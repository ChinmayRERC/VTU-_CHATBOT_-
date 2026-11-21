// HuionBridge.mm — Read/diagnostic-first native CoreBluetooth bridge for Huion Note X10.
// JSON Lines on stdout/stdin. No cloud traffic and no writes until GATT discovery is complete.
#import <Foundation/Foundation.h>
#import <CoreBluetooth/CoreBluetooth.h>
#include <stdio.h>

static NSString *const kHuionUartService = @"6E400001-B5A3-F393-E0A9-E50E24DCCA9E";
static NSString *const kHuionUartWrite = @"6E400003-B5A3-F393-E0A9-E50E24DCCA9E";
static NSString *const kHuionOtaService = @"0000FE00-1212-EFDE-8000-00805F9B34FB";

static void emit(NSString *event, NSDictionary *payload) {
    NSMutableDictionary *d = [NSMutableDictionary dictionaryWithDictionary:payload ?: @{}];
    d[@"event"] = event;
    NSError *err = nil;
    NSData *json = [NSJSONSerialization dataWithJSONObject:d options:0 error:&err];
    if (!err && json) {
        NSString *line = [[NSString alloc] initWithData:json encoding:NSUTF8StringEncoding];
        fprintf(stdout, "%s\n", [line UTF8String]);
        fflush(stdout);
    }
}

@interface HuionDelegate : NSObject <CBCentralManagerDelegate, CBPeripheralDelegate>
@property (nonatomic, strong) CBCentralManager *central;
@property (nonatomic, strong) CBPeripheral *peripheral;
@property (nonatomic, strong) NSMutableDictionary<NSString *, CBPeripheral *> *discoveredPeripherals;
@property (nonatomic, strong) NSMutableArray<CBCharacteristic *> *characteristics;
@property (nonatomic, strong) CBCharacteristic *writeCharacteristic;
@property (nonatomic, strong) NSMutableSet<NSString *> *discoveredServices;
@property (nonatomic, strong) NSMutableSet<NSString *> *enabledNotifications;
@property (nonatomic, strong) NSTimer *handshakeTimer;
@property (nonatomic, strong) NSTimer *discoveryTimer;
@property (nonatomic, assign) BOOL probing;
@property (nonatomic, assign) BOOL handshakeVerified;
@property (nonatomic, assign) BOOL experimentalInkDecoder;
@property (nonatomic, assign) BOOL gotGattReady;
@end

@implementation HuionDelegate

- (instancetype)init {
    if (self = [super init]) {
        self.characteristics = [NSMutableArray array];
        self.discoveredPeripherals = [NSMutableDictionary dictionary];
        self.discoveredServices = [NSMutableSet set];
        self.enabledNotifications = [NSMutableSet set];
        self.central = [[CBCentralManager alloc] initWithDelegate:self queue:dispatch_get_main_queue()];
    }
    return self;
}

- (void)phase:(NSString *)phase detail:(NSString *)detail {
    emit(@"connection-state", @{ @"phase": phase, @"detail": detail ?: @"" });
}

- (void)centralManagerDidUpdateState:(CBCentralManager *)central {
    NSString *state = @"unknown";
    switch (central.state) {
        case CBManagerStatePoweredOn: state = @"poweredOn"; break;
        case CBManagerStatePoweredOff: state = @"poweredOff"; break;
        case CBManagerStateUnauthorized: state = @"unauthorized"; break;
        case CBManagerStateUnsupported: state = @"unsupported"; break;
        case CBManagerStateResetting: state = @"resetting"; break;
        default: break;
    }
    emit(@"ble-state", @{ @"state": state });
    if (central.state == CBManagerStatePoweredOn) {
        [self scan];
    } else {
        [self resetConnection:@"Bluetooth is not available"];
    }
}

- (void)scan {
    if (self.central.state != CBManagerStatePoweredOn) {
        emit(@"scan-error", @{ @"error": @"Bluetooth is not powered on" });
        return;
    }
    emit(@"scan-start", @{});
    [self.central scanForPeripheralsWithServices:nil options:@{ CBCentralManagerScanOptionAllowDuplicatesKey: @YES }];
}

- (void)stopScan {
    [self.central stopScan];
    emit(@"scan-stop", @{});
}

- (void)centralManager:(CBCentralManager *)central
 didDiscoverPeripheral:(CBPeripheral *)peripheral
     advertisementData:(NSDictionary<NSString *,id> *)advertisementData
                  RSSI:(NSNumber *)RSSI {
    NSString *name = peripheral.name ?: advertisementData[CBAdvertisementDataLocalNameKey] ?: @"";
    NSString *lower = [name lowercaseString];
    NSArray<CBUUID *> *services = advertisementData[CBAdvertisementDataServiceUUIDsKey] ?: @[];
    NSMutableArray<NSString *> *serviceNames = [NSMutableArray array];
    BOOL knownService = NO;
    for (CBUUID *uuid in services) {
        NSString *s = uuid.UUIDString.uppercaseString;
        [serviceNames addObject:s];
        if ([s isEqualToString:@"FFE0"] || [s isEqualToString:kHuionUartService] || [s containsString:@"FE00"]) {
            knownService = YES;
        }
    }
    // Only exact product names / known advertised Huion service UUIDs may auto-connect.
    // Generic "note" / "stylus" fragments are intentionally not enough.
    BOOL exactName = [lower isEqualToString:@"huion note-x10"] ||
                     [lower isEqualToString:@"huion note"] || [lower isEqualToString:@"hinote"] ||
                     [lower isEqualToString:@"huion stylus pen"];
    BOOL isHuion = exactName || knownService;
    emit(@"device-found", @{
        @"id": peripheral.identifier.UUIDString ?: @"", @"name": name,
        @"rssi": RSSI ?: @0, @"isHuion": @(isHuion),
        @"knownService": @(knownService), @"services": serviceNames
    });

    if (isHuion) {
        self.discoveredPeripherals[peripheral.identifier.UUIDString] = peripheral;
    }
    // Do not replace an already connecting/connected peripheral with a new advertisement.
    if (isHuion && !self.peripheral) {
        self.peripheral = peripheral;
        [self.central stopScan];
        [self connect];
    }
}

- (void)connect {
    if (!self.peripheral) return;
    [self resetDiscovery];
    self.probing = NO;
    self.handshakeVerified = NO;
    emit(@"connecting", @{ @"id": self.peripheral.identifier.UUIDString ?: @"",
                           @"name": self.peripheral.name ?: @"Huion Note" });
    self.peripheral.delegate = self;
    [self phase:@"connecting" detail:@"Opening BLE link (not synchronized)"];
    [self.central connectPeripheral:self.peripheral options:nil];
    self.discoveryTimer = [NSTimer scheduledTimerWithTimeInterval:20 repeats:NO block:^(__unused NSTimer *t) {
        if (!self.gotGattReady) {
            emit(@"sync-timeout", @{ @"error": @"GATT setup timed out; only the BLE link exists" });
            [self phase:@"link-only" detail:@"BLE linked but GATT discovery did not complete"];
        }
    }];
}

- (void)centralManager:(CBCentralManager *)central didConnectPeripheral:(CBPeripheral *)peripheral {
    // A BLE link is NOT proof that Huion ink transport is ready.
    emit(@"link-connected", @{ @"name": peripheral.name ?: @"Huion Note", @"linkOnly": @YES });
    [self phase:@"linked" detail:@"BLE link established; discovering services"];
    [peripheral discoverServices:nil];
}

- (void)centralManager:(CBCentralManager *)central
 didFailToConnectPeripheral:(CBPeripheral *)peripheral
                 error:(NSError *)error {
    emit(@"connect-error", @{ @"error": error.localizedDescription ?: @"Connection failed" });
    [self resetConnection:nil];
}

- (void)centralManager:(CBCentralManager *)central
 didDisconnectPeripheral:(CBPeripheral *)peripheral
                 error:(NSError *)error {
    emit(@"disconnected", @{ @"error": error.localizedDescription ?: @"" });
    [self resetConnection:nil];
}

- (void)resetConnection:(NSString *)error {
    [self.handshakeTimer invalidate];
    [self.discoveryTimer invalidate];
    self.peripheral.delegate = nil;
    self.peripheral = nil;
    self.writeCharacteristic = nil;
    self.probing = NO;
    self.handshakeVerified = NO;
    self.gotGattReady = NO;
    [self resetDiscovery];
    [self phase:@"disconnected" detail:error ?: @"No connected Huion notebook"];
}

- (void)resetDiscovery {
    [self.characteristics removeAllObjects];
    [self.discoveredServices removeAllObjects];
    [self.enabledNotifications removeAllObjects];
}

- (void)peripheral:(CBPeripheral *)peripheral didDiscoverServices:(NSError *)error {
    if (error) {
        emit(@"service-error", @{ @"error": error.localizedDescription });
        [self phase:@"link-only" detail:@"Service discovery failed"];
        return;
    }
    if (peripheral.services.count == 0) {
        emit(@"service-error", @{ @"error": @"No GATT services found" });
        return;
    }
    for (CBService *service in peripheral.services) {
        [peripheral discoverCharacteristics:nil forService:service];
    }
}

- (void)peripheral:(CBPeripheral *)peripheral
 didDiscoverCharacteristicsForService:(CBService *)service
             error:(NSError *)error {
    if (error) {
        emit(@"service-error", @{ @"error": error.localizedDescription, @"service": service.UUID.UUIDString ?: @"" });
        return;
    }
    for (CBCharacteristic *ch in service.characteristics) {
        [self.characteristics addObject:ch];
        NSString *uuid = [ch.UUID.UUIDString uppercaseString];
        emit(@"characteristic", @{
            @"service": service.UUID.UUIDString ?: @"", @"uuid": uuid,
            @"properties": [self propertyNames:ch.properties]
        });
        if (ch.properties & CBCharacteristicPropertyNotify || ch.properties & CBCharacteristicPropertyIndicate) {
            [peripheral setNotifyValue:YES forCharacteristic:ch];
        }
        // Never take the first arbitrary writable characteristic (that may be the OTA path).
        if (!self.writeCharacteristic && [self isLikelyHuionWriteChannel:ch]) {
            self.writeCharacteristic = ch;
        }
        if ([uuid isEqualToString:@"2A19"]) {
            [peripheral readValueForCharacteristic:ch];
        }
    }
    [self.discoveredServices addObject:service.UUID.UUIDString.uppercaseString];
    [self checkGattReady];
}

- (BOOL)isLikelyHuionWriteChannel:(CBCharacteristic *)ch {
    NSString *uuid = ch.UUID.UUIDString.uppercaseString;
    if (![uuid isEqualToString:@"FFE1"] && ![uuid isEqualToString:kHuionUartWrite] &&
        ![uuid isEqualToString:@"0000FE01-1212-EFDE-8000-00805F9B34FB"]) {
        return NO;
    }
    return (ch.properties & CBCharacteristicPropertyWrite) ||
           (ch.properties & CBCharacteristicPropertyWriteWithoutResponse);
}

- (void)checkGattReady {
    if (self.gotGattReady) return;
    if (self.discoveredServices.count < self.peripheral.services.count) return;
    self.gotGattReady = YES;
    [self.discoveryTimer invalidate];
    emit(@"gatt-ready", @{
        @"count": @(self.characteristics.count),
        @"writeChannel": self.writeCharacteristic.UUID.UUIDString ?: @"",
        @"notifyCount": @(self.enabledNotifications.count)
    });
    [self phase:@"gatt-ready" detail:@"GATT discovered; Huion response not yet verified"];
    // Battery 2A19 may have been discovered before enabling notifications finished.
    for (CBCharacteristic *ch in self.characteristics) {
        if ([ch.UUID.UUIDString.uppercaseString isEqualToString:@"2A19"]) {
            [self.peripheral readValueForCharacteristic:ch];
        }
    }
}

- (NSString *)propertyNames:(CBCharacteristicProperties)p {
    NSMutableArray *arr = [NSMutableArray array];
    if (p & CBCharacteristicPropertyRead) [arr addObject:@"read"];
    if (p & CBCharacteristicPropertyWrite) [arr addObject:@"write"];
    if (p & CBCharacteristicPropertyWriteWithoutResponse) [arr addObject:@"writeWithoutResponse"];
    if (p & CBCharacteristicPropertyNotify) [arr addObject:@"notify"];
    if (p & CBCharacteristicPropertyIndicate) [arr addObject:@"indicate"];
    return [arr componentsJoinedByString:@","];
}

- (void)peripheral:(CBPeripheral *)peripheral
 didUpdateNotificationStateForCharacteristic:(CBCharacteristic *)characteristic
             error:(NSError *)error {
    NSString *uuid = characteristic.UUID.UUIDString.uppercaseString;
    if (error) {
        emit(@"notify-error", @{ @"uuid": uuid, @"error": error.localizedDescription });
        return;
    }
    if (characteristic.isNotifying) {
        [self.enabledNotifications addObject:uuid];
    } else {
        [self.enabledNotifications removeObject:uuid];
    }
    emit(@"notify-state", @{ @"uuid": uuid, @"enabled": @(characteristic.isNotifying) });
}

- (void)peripheral:(CBPeripheral *)peripheral
 didUpdateValueForCharacteristic:(CBCharacteristic *)characteristic
             error:(NSError *)error {
    if (error) {
        emit(@"read-error", @{ @"uuid": characteristic.UUID.UUIDString ?: @"", @"error": error.localizedDescription });
        return;
    }
    if (!characteristic.value) return;
    NSData *value = characteristic.value;
    NSString *uuid = [characteristic.UUID.UUIDString uppercaseString];
    emit(@"raw-packet", @{
        @"uuid": uuid, @"bytes": @((long)value.length), @"hex": [self hexString:value],
        @"timestamp": @((long long)([[NSDate date] timeIntervalSince1970] * 1000))
    });
    if ([uuid isEqualToString:@"2A19"] && value.length >= 1) {
        const uint8_t *b = (const uint8_t *)value.bytes;
        emit(@"battery", @{ @"percent": @(b[0]) });
        emit(@"device-response", @{ @"kind": @"battery" });
    }
    const uint8_t *b = (const uint8_t *)value.bytes;
    // Handshake acknowledgement from the official check command (CD 81 ...).
    if (self.probing && value.length >= 2 && b[0] == 0xCD && b[1] == 0x81) {
        self.probing = NO;
        self.handshakeVerified = YES;
        [self.handshakeTimer invalidate];
        emit(@"handshake-response", @{ @"hex": [self hexString:value] });
        [self phase:@"channel-verified" detail:@"Huion acknowledged the app-level handshake"];
        // Official SendBLEData.getCanvasInfo: CD 95 08 00 00 00 00 ED.
        [self writeBytes:(const uint8_t[]){ 0xCD, 0x95, 0x08, 0x00, 0x00, 0x00, 0x00, 0xED } length:8];
        return;
    }
    if (value.length >= 3 && b[0] == 0xCD && b[1] == 0x95) {
        emit(@"canvas-info", @{ @"hex": [self hexString:value] });
    }
    // Control packets are NOT ink. The old implementation incorrectly drew every >=8 byte packet.
    if (value.length >= 2 && b[0] == 0xCD && b[1] == 0xED) return;
    if (value.length >= 1 && b[0] == 0xCD && !self.experimentalInkDecoder) return;

    if (self.experimentalInkDecoder) {
        [self decodeExperimentalInk:value uuid:uuid];
    } else if (value.length >= 8 && ![uuid isEqualToString:@"2A19"] && b[0] != 0xCD) {
        emit(@"ink-candidate", @{
            @"uuid": uuid, @"bytes": @((long)value.length), @"hex": [self hexString:value],
            @"note": @"Raw data only. Enable the experimental decoder after capturing a real stroke."
        });
    }
}

- (void)decodeExperimentalInk:(NSData *)value uuid:(NSString *)uuid {
    // Explicitly experimental X10 short-frame decoder. Enabled only from the UI so protocol
    // control/status packets are never silently rendered as handwriting.
    const uint8_t *b = (const uint8_t *)value.bytes;
    if (b[0] == 0xCD || value.length < 8)return;
    for (NSUInteger offset = 0; offset + 8 <= value.length; offset += 8) {
        uint16_t x = b[offset] | (b[offset + 1] << 8);
        uint16_t y = b[offset + 2] | (b[offset + 3] << 8);
        uint16_t pressure = b[offset + 4] | (b[offset + 5] << 8);
        uint8_t flags = b[offset + 6];
        if (x == 0xFFFF || y == 0xFFFF || pressure > 16383) continue;
        emit(@"stroke-point", @{ @"x": @(x), @"y": @(y), @"pressure": @(pressure),
                                  @"flags": @(flags), @"uuid": uuid,
                                  @"decoder": @"experimental-short-frame-v1", @"verified": @NO });
    }
}

- (NSString *)hexString:(NSData *)data {
    const uint8_t *b = (const uint8_t *)data.bytes;
    NSMutableString *s = [NSMutableString stringWithCapacity:data.length * 3];
    for (NSUInteger i = 0; i < data.length; i++) {
        [s appendFormat:@"%02X%s", b[i], i + 1 == data.length ? "" : " "];
    }
    return s;
}

- (void)readDeviceStatus {
    if (!self.peripheral || !self.gotGattReady) {
        emit(@"write-error", @{ @"error": @"Device is linked but GATT is not ready" });
        return;
    }
    for (CBCharacteristic *ch in self.characteristics) {
        if (ch.properties & CBCharacteristicPropertyRead) {
            [self.peripheral readValueForCharacteristic:ch];
        }
    }
    [self.peripheral readRSSI];
    [self phase:@"gatt-ready" detail:@"Reading device status; Huion handshake not yet verified"];
}

- (void)probeHandshake {
    if (!self.peripheral || !self.gotGattReady) {
        emit(@"write-error", @{ @"error": @"Cannot probe before GATT discovery completes" });
        return;
    }
    if (!self.writeCharacteristic) {
        emit(@"write-error", @{ @"error": @"No known safe Huion command characteristic found (FFE1 / UART TX / FE01)" });
        [self phase:@"link-only" detail:@"GATT found but Huion command channel is unknown"];
        return;
    }
    self.probing = YES;
    [self.handshakeTimer invalidate];
    self.handshakeTimer = [NSTimer scheduledTimerWithTimeInterval:8 repeats:NO block:^(__unused NSTimer *t) {
        if (self.probing) {
            self.probing = NO;
            [self phase:@"handshake-unverified" detail:@"BLE link is open, but no Huion CD81 acknowledgement arrived"];
            emit(@"sync-timeout", @{ @"error": @"Connected at BLE level only: no Huion app-level response" });
        }
    }];
    // Exact bytes recovered from SendBLEData.sendCheckData ARM64 constants.
    [self writeBytes:(const uint8_t[]){ 0xCD, 0x81, 0x08, 0x00, 0x00, 0x00, 0x00, 0xED } length:8];
    [self phase:@"handshake-pending" detail:@"CD81 handshake sent; waiting for a real device response"];
}

- (void)writeBytes:(const uint8_t *)bytes length:(NSUInteger)length {
    if (!self.peripheral || !self.writeCharacteristic) return;
    NSData *data = [NSData dataWithBytes:bytes length:length];
    CBCharacteristicWriteType type = (self.writeCharacteristic.properties & CBCharacteristicPropertyWrite)
        ? CBCharacteristicWriteWithResponse : CBCharacteristicWriteWithoutResponse;
    [self.peripheral writeValue:data forCharacteristic:self.writeCharacteristic type:type];
    emit(@"write-sent", @{ @"bytes": @(length), @"uuid": self.writeCharacteristic.UUID.UUIDString ?: @"" });
}

- (void)writeHex:(NSString *)hex {
    NSMutableData *data = [NSMutableData data];
    NSCharacterSet *ws = [NSCharacterSet whitespaceAndNewlineCharacterSet];
    for (NSString *tok in [hex componentsSeparatedByCharactersInSet:ws]) {
        if (tok.length < 2) continue;
        unsigned int val = 0;
        [[NSScanner scannerWithString:tok] scanHexInt:&val];
        uint8_t b = (uint8_t)val;
        [data appendBytes:&b length:1];
    }
    if (data.length == 0) {
        emit(@"write-error", @{ @"error": @"No valid hexadecimal bytes supplied" });
        return;
    }
    [self writeBytes:(const uint8_t *)data.bytes length:data.length];
}

@end

static HuionDelegate *gDelegate = nil;

int main(int argc, const char *argv[]) {
    @autoreleasepool {
        gDelegate = [[HuionDelegate alloc] init];
        emit(@"ready", @{ @"version": @"2.0", @"protocol": @"huion-x10-ble" });

        dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
            char line[8192];
            while (fgets(line, sizeof(line), stdin)) {
                NSString *s = [[NSString alloc] initWithUTF8String:line];
                NSError *err = nil;
                NSDictionary *cmd = [NSJSONSerialization JSONObjectWithData:[s dataUsingEncoding:NSUTF8StringEncoding] options:0 error:&err];
                if (err || ![cmd isKindOfClass:[NSDictionary class]]) continue;
                NSString *action = cmd[@"action"] ?: @"";
                dispatch_async(dispatch_get_main_queue(), ^{
                    if ([action isEqualToString:@"scan"]) {
                        [gDelegate scan];
                    } else if ([action isEqualToString:@"stop-scan"]) {
                        [gDelegate stopScan];
                    } else if ([action isEqualToString:@"connect"]) {
                        NSString *identifier = cmd[@"id"] ?: @"";
                        NSUUID *uuid = [[NSUUID alloc] initWithUUIDString:identifier];
                        NSArray *peripherals = uuid ? [gDelegate.central retrievePeripheralsWithIdentifiers:@[uuid]] : @[];
                        CBPeripheral *target = peripherals.count > 0 ? peripherals.firstObject : nil;
                        if (!target && identifier.length > 0) {
                            target = gDelegate.discoveredPeripherals[identifier];
                        }
                        if (target) {
                            gDelegate.peripheral = target;
                            [gDelegate connect];
                        } else if (identifier.length > 0) {
                            emit(@"connect-error", @{ @"error": @"Device not found. Scan and select the Huion device explicitly." });
                        } else {
                            [gDelegate.central stopScan];
                            [gDelegate scan];
                        }
                    } else if ([action isEqualToString:@"disconnect"]) {
                        if (gDelegate.peripheral) {
                            [gDelegate.central cancelPeripheralConnection:gDelegate.peripheral];
                        }
                    } else if ([action isEqualToString:@"probe"]) {
                        [gDelegate probeHandshake];
                    } else if ([action isEqualToString:@"read-status"]) {
                        [gDelegate readDeviceStatus];
                    } else if ([action isEqualToString:@"enable-ink-decoder"]) {
                        gDelegate.experimentalInkDecoder = YES;
                        [gDelegate phase:@"experimental-ink" detail:@"Experimental short-frame ink decoder enabled"];
                    } else if ([action isEqualToString:@"disable-ink-decoder"]) {
                        gDelegate.experimentalInkDecoder = NO;
                    } else if ([action isEqualToString:@"write"]) {
                        [gDelegate writeHex:cmd[@"hex"] ?: @""];
                    }
                });
            }
        });
        [[NSRunLoop currentRunLoop] run];
    }
    return 0;
}
