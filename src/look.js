// Every subject has its own sign and colour (an OKLCH hue). A subject that is not listed gets one from its code.
// These hues are tested for contrast in light and dark, so use no others. Neighbours never share one.
const HUES = [355, 45, 160, 300, 210, 20, 135, 265, 325, 185, 245];
const LOOK = {
  BMATS101: ['∂', 355], BPHYS102: ['λ', 45], BPOPS103: ['C', 160], BESCK104A: ['Ω', 300], BETCK105H: ['IoT', 210], BPLCK105B: ['py', 20],
  BMATS201: ['∇', 300], BCHES202: ['pH', 160], BCEDK203: ['CAD', 45], BPLCK205B: ['</>', 325], BICOK207: ['§', 245],
  BCS301: ['σ²', 355], BCS302: ['⊕', 45], BCS303: ['fork', 160], BCS304: ['*p', 300], BCS306A: ['new', 210],
  BCS401: ['O(n)', 210], BCS402: ['ARM', 45], BCS403: ['⋈', 245], BCS405A: ['∀x', 135], BBOC407: ['DNA', 355],
  BCS501: ['UML', 160], BCS502: ['TCP', 185], BCS503: ['δ', 20], BCS504: ['JS', 45], BCS515B: ['A*', 300], BRMK557: ['©', 265], BCS508: ['CO₂', 135], BCS515A: ['RGB', 325], BCS515C: ['$_', 355], BCS515D: ['RPC', 245],
  BCS601: ['VM', 210], BCS602: ['ŷ', 20], BCS613A: ['<T>', 135],
  BCS701: ['RSA', 325], BCS702: ['MPI', 45], BCS703: ['∑w', 265],
  BCS801: ['v1', 160], BCSI802: ['job', 300],
};
export const look = (code) => LOOK[code] || [code.slice(-3), HUES[[...code].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length]];
