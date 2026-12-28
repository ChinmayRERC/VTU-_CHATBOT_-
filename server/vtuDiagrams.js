/**
 * Exam diagrams for VTU 2022-scheme Semester 5 subjects, written as Mermaid so every label is exact.
 * Each one is indexed in the RAG (so the tutor finds and reuses it) and matched to repeated
 * "with a neat diagram" questions in the Exam Predictor.
 * keywords: words a question about this diagram uses. notes: what examiners look for.
 */
export const VTU_DIAGRAMS = [
  // ---------------- BCS501 Software Engineering & Project Management ----------------
  {
    id: 'bcs501-layers',
    code: 'BCS501',
    module: 1,
    title: 'Software engineering: a layered technology',
    keywords: 'software engineering layers layered technology quality focus process methods tools',
    notes: 'Draw four stacked layers, quality focus at the bottom. Process is the glue that holds the layers together; methods give the technical how-to; tools give automated support.',
    mermaid: `flowchart BT
  Q["Quality focus (bedrock: total quality management, six sigma)"] --> P["Process (framework of key process areas)"]
  P --> M["Methods (communication, requirements, design, construction, testing, support)"]
  M --> T["Tools (automated or semi-automated support, CASE)"]`
  },
  {
    id: 'bcs501-generic-framework',
    code: 'BCS501',
    module: 1,
    title: 'Generic process framework and umbrella activities',
    keywords: 'generic process framework five activities communication planning modeling construction deployment umbrella activities software process',
    notes: 'Five framework activities in order, each made of software engineering actions and work tasks; umbrella activities span the whole project.',
    mermaid: `flowchart LR
  C["Communication"] --> P["Planning"] --> M["Modeling<br/>analysis + design"] --> K["Construction<br/>code + test"] --> D["Deployment<br/>delivery + feedback"]
  D -. "feedback / next increment" .-> C
  subgraph U["Umbrella activities (whole project)"]
    U1["Project tracking and control"]
    U2["Risk management"]
    U3["Software quality assurance"]
    U4["Technical reviews"]
    U5["Measurement"]
    U6["Configuration management"]
    U7["Reusability management"]
    U8["Work product preparation"]
  end`
  },
  {
    id: 'bcs501-waterfall',
    code: 'BCS501',
    module: 1,
    title: 'Waterfall model',
    keywords: 'waterfall model classic life cycle linear sequential prescriptive process model',
    notes: 'Linear and sequential. Mention its problems: real projects rarely follow the sequence, requirements must be known up front, a working version is seen only late.',
    mermaid: `flowchart TD
  A["Communication<br/>project initiation, requirements gathering"] --> B["Planning<br/>estimating, scheduling, tracking"]
  B --> C["Modeling<br/>analysis, design"]
  C --> D["Construction<br/>code, test"]
  D --> E["Deployment<br/>delivery, support, feedback"]`
  },
  {
    id: 'bcs501-vmodel',
    code: 'BCS501',
    module: 1,
    title: 'V-model',
    keywords: 'v model v-model verification validation waterfall variation testing',
    notes: 'Left side goes down from requirements to code; right side climbs back up with a test level that validates each left-side model. Label the horizontal pairs.',
    mermaid: `flowchart TD
  R["Requirements modeling"] --> A["Architectural design"] --> CD["Component design"] --> CG["Code generation"]
  CG --> UT["Unit testing"] --> IT["Integration testing"] --> ST["System testing"] --> AT["Acceptance testing"]
  R -. "validated by" .- AT
  A -. "validated by" .- ST
  CD -. "validated by" .- IT`
  },
  {
    id: 'bcs501-incremental',
    code: 'BCS501',
    module: 1,
    title: 'Incremental process model',
    keywords: 'incremental process model increments delivery core product',
    notes: 'Linear sequences staggered in calendar time; increment 1 is the core product. Each increment repeats communication-planning-modeling-construction-deployment.',
    mermaid: `flowchart LR
  subgraph I1["Increment 1 (core product)"]
    a1["Comm"] --> b1["Plan"] --> c1["Model"] --> d1["Construct"] --> e1["Deploy"]
  end
  subgraph I2["Increment 2"]
    a2["Comm"] --> b2["Plan"] --> c2["Model"] --> d2["Construct"] --> e2["Deploy"]
  end
  subgraph In["Increment n"]
    an["Comm"] --> bn["Plan"] --> cn["Model"] --> dn["Construct"] --> en["Deploy"]
  end
  e1 -- "delivery of 1st increment" --> a2
  e2 -- "..." --> an`
  },
  {
    id: 'bcs501-prototyping',
    code: 'BCS501',
    module: 1,
    title: 'Prototyping paradigm',
    keywords: 'prototyping paradigm prototype evolutionary process model quick design',
    notes: 'A cycle: communication, quick plan, modeling quick design, construction of prototype, deployment delivery and feedback, then back to communication.',
    mermaid: `flowchart LR
  C["Communication"] --> Q["Quick plan"] --> M["Modeling:<br/>quick design"] --> K["Construction<br/>of prototype"] --> D["Deployment:<br/>delivery and feedback"]
  D --> C`
  },
  {
    id: 'bcs501-spiral',
    code: 'BCS501',
    module: 1,
    title: 'Spiral model (Boehm)',
    keywords: 'spiral model boehm evolutionary risk driven',
    notes: 'Each loop passes through the framework activities clockwise starting at the centre; each circuit is risk driven and ends with an anchor point milestone. Mention advantages (risk handling, large systems) and disadvantages (needs risk expertise, hard to sell fixed cost).',
    mermaid: `flowchart LR
  S(("Start")) --> C["Communication"]
  C --> P["Planning<br/>estimation, scheduling, risk analysis"]
  P --> M["Modeling<br/>analysis, design"]
  M --> K["Construction<br/>code, test"]
  K --> D["Deployment<br/>delivery, feedback"]
  D -- "next circuit: concept, new product, enhancement" --> C`
  },
  {
    id: 'bcs501-unified-process',
    code: 'BCS501',
    module: 1,
    title: 'Unified Process phases',
    keywords: 'unified process phases inception elaboration construction transition production',
    notes: 'Five phases mapped to the generic activities; iterative and incremental, use-case driven, architecture centric.',
    mermaid: `flowchart LR
  I["Inception<br/>communication, planning"] --> E["Elaboration<br/>planning, modeling"] --> C["Construction<br/>construction"] --> T["Transition<br/>deployment"] --> P["Production<br/>use, monitoring, support"]
  T -. "software increment released" .-> P`
  },
  {
    id: 'bcs501-req-tasks',
    code: 'BCS501',
    module: 2,
    title: 'Requirements engineering tasks',
    keywords: 'requirements engineering tasks inception elicitation elaboration negotiation specification validation management',
    notes: 'Seven distinct tasks; some happen in parallel, and requirements management runs through all of them.',
    mermaid: `flowchart LR
  A["Inception"] --> B["Elicitation"] --> C["Elaboration"] --> D["Negotiation"] --> E["Specification"] --> F["Validation"]
  M["Requirements management<br/>(traceability, change control)"] -.- B
  M -.- D
  M -.- F`
  },
  {
    id: 'bcs501-safehome-usecase',
    code: 'BCS501',
    module: 2,
    title: 'UML use case diagram: SafeHome home security function',
    keywords: 'uml use case diagram safehome safe home security function homeowner actor',
    notes: 'Actors outside the system boundary, use cases as ovals inside. Homeowner is the primary actor; sensors and the monitoring and response subsystem are secondary actors.',
    mermaid: `flowchart LR
  H["Actor: Homeowner"]
  subgraph SH["SafeHome system boundary"]
    U1(["Arms / disarms system"])
    U2(["Accesses system via Internet"])
    U3(["Responds to alarm event"])
    U4(["Encounters an error condition"])
    U5(["Reconfigures sensors and system features"])
  end
  A["Actor: System administrator"]
  S["Actor: Sensors"]
  H --- U1
  H --- U2
  H --- U3
  H --- U4
  A --- U5
  S --- U3`
  },
  {
    id: 'bcs501-activity-camera',
    code: 'BCS501',
    module: 2,
    title: 'Activity diagram: access camera surveillance via the Internet, display camera views',
    keywords: 'activity diagram camera surveillance internet display camera views safehome',
    notes: 'Rounded boxes are activities, diamonds are decisions, with one start and one end node. Swimlanes (homeowner, camera, interface) give the swimlane diagram variant.',
    mermaid: `flowchart TD
  S(("start")) --> A["Enter password and user ID"]
  A --> V{"Valid password / ID?"}
  V -- "no" --> R{"Input tries remain?"}
  R -- "yes" --> A
  R -- "no" --> X(("end"))
  V -- "yes" --> F["Select major function"]
  F --> G{"Surveillance?"}
  G -- "other functions" --> F
  G -- "yes" --> T["Select surveillance"] --> P["Select specific camera from floor plan<br/>or thumbnail"]
  P --> W["View camera output in labelled window"]
  W --> Q{"Prompt for another view?"}
  Q -- "yes" --> P
  Q -- "exit" --> X`
  },
  {
    id: 'bcs501-analysis-model',
    code: 'BCS501',
    module: 2,
    title: 'Elements of the analysis (requirements) model',
    keywords: 'elements analysis model requirements model scenario based class based behavioral flow oriented',
    notes: 'Four elements around the software requirements: scenario-based, class-based, behavioral and flow-oriented, with the UML or model each one uses.',
    mermaid: `flowchart TB
  R["Requirements model"]
  R --- S["Scenario-based<br/>use cases, activity and swimlane diagrams"]
  R --- C["Class-based<br/>class diagrams, CRC models, collaboration"]
  R --- B["Behavioral<br/>state diagrams, sequence diagrams"]
  R --- F["Flow-oriented<br/>data flow diagrams, control flow, processing narratives"]`
  },
  {
    id: 'bcs501-crc',
    code: 'BCS501',
    module: 2,
    title: 'CRC (Class-Responsibility-Collaborator) card',
    keywords: 'crc class responsibility collaborator modeling card index card',
    notes: 'One index card per class: class name on top, responsibilities on the left, collaborators on the right. Example: FloorPlan in SafeHome.',
    mermaid: `flowchart LR
  subgraph Card["Class: FloorPlan"]
    direction LR
    subgraph Resp["Responsibilities"]
      r1["Defines floor plan name / type"]
      r2["Manages floor plan positioning"]
      r3["Scales floor plan for display"]
      r4["Incorporates walls, doors and windows"]
      r5["Shows position of video cameras"]
    end
    subgraph Coll["Collaborators"]
      c1["Wall"]
      c2["Camera"]
    end
  end`
  },
  {
    id: 'bcs501-state-controlpanel',
    code: 'BCS501',
    module: 2,
    title: 'State diagram: SafeHome ControlPanel class (behavioral modeling)',
    keywords: 'state diagram behavioral modeling control panel safehome states events',
    notes: 'States with entry actions, transitions labelled event [guard] / action. The sequence diagram shows the same behaviour as messages between objects over time.',
    mermaid: `stateDiagram-v2
  [*] --> Reading
  Reading --> Comparing : password entered
  Comparing --> Selecting : do: validatePassword [password = correct]
  Comparing --> Reading : [password = incorrect and numberOfTries < maxTries]
  Comparing --> Locked : [numberOfTries > maxTries]
  Locked --> Reading : timer > lockedTime
  Selecting --> Reading : key hit / activation successful`
  },
  {
    id: 'bcs501-xp',
    code: 'BCS501',
    module: 3,
    title: 'Extreme Programming (XP) process',
    keywords: 'extreme programming xp process framework activities planning design coding testing',
    notes: 'Four framework activities in a loop, with the practice of each written beside it. This exact diagram has come up in every BCS501 paper so far.',
    mermaid: `flowchart LR
  P["Planning<br/>user stories, values,<br/>acceptance test criteria,<br/>iteration plan"] --> D["Design<br/>simple design, CRC cards,<br/>spike solutions (prototypes)"]
  D --> C["Coding<br/>pair programming,<br/>refactoring, unit tests first"]
  C --> T["Test<br/>unit test, continuous integration,<br/>acceptance testing"]
  T --> R["Software increment released<br/>project velocity computed"]
  R --> P`
  },
  {
    id: 'bcs501-scrum',
    code: 'BCS501',
    module: 3,
    title: 'Scrum process flow',
    keywords: 'scrum process flow sprint backlog daily scrum meeting product backlog',
    notes: 'Product backlog, sprint backlog, the sprint (30 days) with a daily 15-minute Scrum meeting (what did you do, obstacles, what next), and a demo of the increment at the end.',
    mermaid: `flowchart LR
  PB["Product backlog<br/>prioritized features"] --> SB["Sprint backlog<br/>features assigned to sprint"]
  SB --> S["Sprint: 30 days<br/>backlog items expanded by team"]
  S --> DS["Daily Scrum meeting: 15 min<br/>1. What did you do since last meeting?<br/>2. Any obstacles?<br/>3. What will you do by next meeting?"]
  DS --> S
  S --> I["New functionality demonstrated<br/>at end of sprint (increment)"]
  I -- "retrospective, re-prioritize" --> PB`
  },
  {
    id: 'bcs501-cost-of-change',
    code: 'BCS501',
    module: 3,
    title: 'Agility and the cost of change',
    keywords: 'agility cost of change conventional agile development schedule progress',
    notes: 'Draw a graph: x-axis development schedule progress, y-axis development cost. The conventional curve rises steeply (non-linear) late in the project; the idealized agile curve stays flat because increments, continuous testing and pair programming keep each change cheap.',
    mermaid: `flowchart LR
  subgraph G["Graph to draw: cost of change vs development schedule progress"]
    direction TB
    C1["Conventional process:<br/>cost rises non-linearly as the project progresses"]
    C2["Idealized agile process:<br/>cost of change stays almost flat"]
  end
  W["Why agile is flatter:<br/>incremental delivery, continuous unit testing,<br/>pair programming, customer on the team"] --> C2`
  },
  {
    id: 'bcs501-asd',
    code: 'BCS501',
    module: 3,
    title: 'Adaptive Software Development (ASD)',
    keywords: 'adaptive software development asd speculation collaboration learning',
    notes: 'Three phases in a cycle: speculation, collaboration, learning, ending in a software increment with adjustments for later cycles.',
    mermaid: `flowchart LR
  S["Speculation<br/>adaptive cycle planning, mission statement,<br/>project constraints, basic requirements"] --> C["Collaboration<br/>requirements gathering, JAD, mini-specs"]
  C --> L["Learning<br/>components implemented and tested,<br/>focus groups, formal technical reviews, postmortems"]
  L --> R["Software increment<br/>adjustments for subsequent cycles"]
  R --> S`
  },
  {
    id: 'bcs501-pmlc',
    code: 'BCS501',
    module: 4,
    title: 'Project management life cycle',
    keywords: 'project management life cycle phases initiation planning execution closure',
    notes: 'Initiation (feasibility, business case), planning (scope, schedule, resources, risk), execution, monitoring and control running alongside execution, and closure.',
    mermaid: `flowchart LR
  I["Project initiation<br/>feasibility, business case,<br/>objectives"] --> P["Project planning<br/>scope, schedule, cost,<br/>resources, risk plan"]
  P --> E["Project execution<br/>build the product,<br/>manage the team"]
  E --> C["Project closure<br/>handover, review,<br/>lessons learned"]
  M["Monitoring and control<br/>compare actual vs plan,<br/>corrective action"] <--> E`
  },
  {
    id: 'bcs501-spm-activities',
    code: 'BCS501',
    module: 4,
    title: 'Activities covered by software project management (ISO 12207 view)',
    keywords: 'activities covered by software project management feasibility study planning project execution iso 12207 software development life cycle',
    notes: 'Feasibility study, then planning, then project execution. Execution expands into the ISO 12207 life cycle stages; planning is repeated at each stage.',
    mermaid: `flowchart LR
  F["Feasibility study<br/>is it worth doing?"] --> P["Planning<br/>how do we do it?"] --> X["Project execution<br/>do it!"]
  subgraph ISO["ISO 12207 software development life cycle"]
    a["Requirements analysis"] --> b["Architecture design"] --> c["Detailed design"] --> d["Code and test"] --> e["Integration"] --> f["Qualification testing"] --> g["Installation"] --> h["Acceptance support"]
  end
  X --> a`
  },
  {
    id: 'bcs501-management-control',
    code: 'BCS501',
    module: 4,
    title: 'Project management control cycle',
    keywords: 'management control cycle data information decisions actions real world modelling',
    notes: 'Data from the real world is turned into information, compared against objectives, leading to decisions and actions that change the real world.',
    mermaid: `flowchart LR
  RW["Real world (project)"] -- "data" --> DC["Data collection"]
  DC -- "information" --> PR["Data processing / comparison<br/>with objectives"]
  PR --> MK["Making decisions<br/>(modelling options)"]
  MK -- "actions" --> IM["Implementation"] --> RW`
  },
  {
    id: 'bcs501-cmm',
    code: 'BCS501',
    module: 5,
    title: 'CMM: five maturity levels',
    keywords: 'capability maturity model cmm levels sei key process areas',
    notes: 'Five levels from initial to optimizing; mention the key process areas (KPAs) at each level.',
    mermaid: `flowchart BT
  L1["Level 1: Initial<br/>ad hoc, chaotic"] --> L2["Level 2: Repeatable<br/>requirements mgmt, project planning, tracking,<br/>subcontract mgmt, SQA, configuration mgmt"]
  L2 --> L3["Level 3: Defined<br/>process focus and definition, training,<br/>integrated SW mgmt, peer reviews"]
  L3 --> L4["Level 4: Managed<br/>quantitative process mgmt,<br/>software quality mgmt"]
  L4 --> L5["Level 5: Optimizing<br/>defect prevention, technology change,<br/>process change mgmt"]`
  },
  {
    id: 'bcs501-iso9126',
    code: 'BCS501',
    module: 5,
    title: 'ISO 9126 software quality characteristics',
    keywords: 'software quality models iso 9126 characteristics functionality reliability usability efficiency maintainability portability',
    notes: 'Six characteristics, each with sub-characteristics. Also name McCall and Boehm when the question says "quality models".',
    mermaid: `flowchart TB
  Q["ISO 9126 software quality"]
  Q --- F["Functionality<br/>suitability, accuracy, interoperability, security"]
  Q --- R["Reliability<br/>maturity, fault tolerance, recoverability"]
  Q --- U["Usability<br/>understandability, learnability, operability"]
  Q --- E["Efficiency<br/>time behaviour, resource utilization"]
  Q --- M["Maintainability<br/>analysability, changeability, stability, testability"]
  Q --- P["Portability<br/>adaptability, installability, replaceability"]`
  },

  // ---------------- BCS515C Unix System Programming ----------------
  {
    id: 'bcs515c-architecture',
    code: 'BCS515C',
    module: 1,
    title: 'UNIX architecture',
    keywords: 'unix architecture operating system kernel shell hardware layers',
    notes: 'Concentric layers: hardware at the centre, kernel around it, shell and utilities outside, user applications on the outside. Users reach the kernel only through the shell and system calls.',
    mermaid: `flowchart TB
  U["Users"] --> A["Application programs and utilities<br/>cp, ls, grep, vi, cc ..."]
  A --> S["Shell (sh, bash, ksh)<br/>command interpreter"]
  S -- "system calls" --> K["Kernel<br/>process mgmt, memory mgmt,<br/>file system, device drivers"]
  K --> H["Hardware<br/>CPU, memory, disk, terminals"]`
  },
  {
    id: 'bcs515c-kernel-shell',
    code: 'BCS515C',
    module: 1,
    title: 'Kernel and shell relationship',
    keywords: 'kernel shell relationship unix operating system interface system calls',
    notes: 'The shell reads the command, expands it and asks the kernel to run it through system calls; the kernel talks to the hardware. There is one kernel but each user can run their own shell.',
    mermaid: `flowchart LR
  U1["User 1"] --> S1["Shell 1"]
  U2["User 2"] --> S2["Shell 2"]
  U3["User 3"] --> S3["Shell 3"]
  S1 -- "system calls" --> K["Kernel<br/>(one, resident in memory)"]
  S2 -- "system calls" --> K
  S3 -- "system calls" --> K
  K --> H["Hardware"]`
  },
  {
    id: 'bcs515c-filesystem',
    code: 'BCS515C',
    module: 1,
    title: 'UNIX file system tree (parent-child relationship)',
    keywords: 'file system hierarchy tree parent child relationship directories root pathnames',
    notes: 'Root at the top; every file has one parent. Use it to explain absolute pathnames (from /) and relative pathnames (from the current directory, . and ..).',
    mermaid: `flowchart TD
  R["/ (root)"] --> bin["bin"]
  R --> dev["dev"]
  R --> etc["etc"]
  R --> home["home"]
  R --> tmp["tmp"]
  R --> usr["usr"]
  R --> var["var"]
  home --> k["kumar"]
  home --> s["sharma"]
  k --> p["progs"]
  k --> f["safe"]
  usr --> ub["bin"]
  usr --> ul["lib"]`
  },
  {
    id: 'bcs515c-standard-files',
    code: 'BCS515C',
    module: 2,
    title: 'Three standard files, redirection and pipes',
    keywords: 'three standard files standard input output error redirection pipe file descriptors',
    notes: 'Descriptors 0, 1 and 2; < and > redirect, 2> redirects errors, | connects the standard output of one command to the standard input of the next.',
    mermaid: `flowchart LR
  KB["Keyboard or file<br/>(< file)"] -- "0: standard input" --> C["Command"]
  C -- "1: standard output" --> SO["Terminal or file<br/>(> file, >> file)"]
  C -- "2: standard error" --> SE["Terminal or file<br/>(2> file)"]
  C -- "| pipe" --> C2["Next command<br/>(reads it as its standard input)"]`
  },
  {
    id: 'bcs515c-program-start',
    code: 'BCS515C',
    module: 3,
    title: 'How a C program is started and terminated',
    keywords: 'c program started terminated exit handlers atexit _exit start up routine',
    notes: 'The kernel starts the program only through exec, via the C start-up routine that calls main. Voluntary exits are return from main, exit, _exit; exit runs the atexit handlers and flushes the standard I/O streams.',
    mermaid: `flowchart TD
  K["Kernel"] -- "exec" --> SU["C start-up routine"]
  SU -- "call / return" --> MN["main function"]
  MN -- "call / return" --> UF["user functions"]
  SU -- "exit (after main returns)" --> EX["exit function"]
  MN -- "exit" --> EX
  UF -- "exit" --> EX
  EX -- "call / return" --> EH["exit handlers<br/>(registered with atexit, up to 32)"]
  EX -- "call / return" --> IO["standard I/O cleanup"]
  EX -- "_exit or _Exit" --> K
  MN -- "_exit" --> K
  UF -- "_exit" --> K`
  },
  {
    id: 'bcs515c-memory-layout',
    code: 'BCS515C',
    module: 3,
    title: 'Memory layout of a C program',
    keywords: 'memory layout c program text segment data bss heap stack',
    notes: 'From low to high address: text, initialized data, uninitialized data (bss, zeroed by exec), heap growing up, stack growing down, then command-line arguments and environment variables.',
    mermaid: `flowchart BT
  T["Text segment<br/>machine instructions, sharable, read-only"] --> D["Initialized data segment<br/>int maxcount = 99;"]
  D --> B["Uninitialized data (bss)<br/>long sum[1000]; zeroed by exec"]
  B --> H["Heap<br/>malloc, grows upward"]
  H --> G["(unused gap)"]
  G --> S["Stack<br/>automatic variables, return addresses,<br/>grows downward"]
  S --> A["Command-line arguments<br/>and environment variables<br/>(high address)"]`
  },
  {
    id: 'bcs515c-fork-vfork',
    code: 'BCS515C',
    module: 4,
    title: 'fork versus vfork',
    keywords: 'fork vfork system calls difference parent child process copy on write',
    notes: 'fork returns 0 in the child and the child PID in the parent; the child gets a copy (copy-on-write) of the address space. vfork shares the parent address space and suspends the parent until the child calls exec or _exit.',
    mermaid: `flowchart TD
  P["Parent process"] -- "pid = fork()" --> F{"fork returns"}
  F -- "pid == 0" --> C["Child: copy of parent's data,<br/>heap and stack (copy-on-write)"]
  F -- "pid > 0" --> PP["Parent continues<br/>(order of running is not fixed)"]
  P -- "pid = vfork()" --> V["Child runs in the parent's<br/>address space"]
  V -- "parent blocked until" --> E["child calls exec or _exit"]
  E --> PR["Parent resumes"]`
  },
  {
    id: 'bcs515c-pipe',
    code: 'BCS515C',
    module: 4,
    title: 'Pipe from parent to child after fork',
    keywords: 'pipes limitations parent child send data pipe fd half duplex',
    notes: 'pipe(fd) gives fd[0] for reading and fd[1] for writing; after fork the parent closes fd[0] and the child closes fd[1]. Limitations: half duplex, and only between related processes.',
    mermaid: `flowchart LR
  subgraph Parent
    pw["fd[1] write"]
    pr["fd[0] closed"]
  end
  subgraph Kernel
    PIPE["pipe buffer"]
  end
  subgraph Child
    cr["fd[0] read"]
    cw["fd[1] closed"]
  end
  pw --> PIPE --> cr`
  },
  {
    id: 'bcs515c-fifo-client-server',
    code: 'BCS515C',
    module: 4,
    title: 'Client-server communication using FIFOs',
    keywords: 'fifo client server communication named pipe well known fifo mkfifo',
    notes: 'Clients write requests into the well-known FIFO of the server; the server replies through a client-specific FIFO named with the process ID of the client.',
    mermaid: `flowchart LR
  C1["Client 1"] -- "write request" --> WK["Well-known FIFO<br/>(created with mkfifo)"]
  C2["Client 2"] -- "write request" --> WK
  C3["Client 3"] -- "write request" --> WK
  WK -- "read requests" --> S["Server"]
  S -- "write reply" --> F1["client-specific FIFO<br/>/tmp/serv1.pid1"] -- "read reply" --> C1
  S -- "write reply" --> F2["client-specific FIFO<br/>/tmp/serv1.pid2"] -- "read reply" --> C2
  S -- "write reply" --> F3["client-specific FIFO<br/>/tmp/serv1.pid3"] -- "read reply" --> C3`
  },
  {
    id: 'bcs515c-ipc-sysv',
    code: 'BCS515C',
    module: 4,
    title: 'System V IPC: message queues, semaphores, shared memory',
    keywords: 'semaphores message queues shared memory system v ipc',
    notes: 'All three are kernel objects identified by a key and an identifier (ftok, msgget/semget/shmget). Message queues pass typed messages, semaphores synchronize, shared memory is the fastest because data is not copied.',
    mermaid: `flowchart LR
  PA["Process A"] -- "msgsnd" --> MQ["Message queue"] -- "msgrcv" --> PB["Process B"]
  PA -- "semop P / V" --> SEM["Semaphore set"]
  PB -- "semop P / V" --> SEM
  PA -- "shmat, read / write" --> SHM["Shared memory segment"]
  PB -- "shmat, read / write" --> SHM`
  },
  {
    id: 'bcs515c-signals',
    code: 'BCS515C',
    module: 5,
    title: 'Signal life cycle (generation, blocking, delivery)',
    keywords: 'signal generated pending delivered blocked sigprocmask sigaction handler',
    notes: 'A generated signal is pending until delivered. sigprocmask blocks it (it stays pending); on delivery the action set with signal or sigaction runs: default, ignore, or catch with a handler.',
    mermaid: `flowchart LR
  G["Signal generated<br/>kill, alarm, Ctrl-C, hardware fault"] --> P["Pending"]
  P --> B{"Blocked in the<br/>signal mask? (sigprocmask)"}
  B -- "yes" --> P
  B -- "no" --> D["Delivered"]
  D --> A{"Action (signal / sigaction)"}
  A --> A1["Default (SIG_DFL)<br/>terminate, core, stop"]
  A --> A2["Ignore (SIG_IGN)"]
  A --> A3["Catch: run handler"]`
  },
  {
    id: 'bcs515c-daemon-logging',
    code: 'BCS515C',
    module: 5,
    title: 'Error logging facility for a daemon process (BSD syslog)',
    keywords: 'daemon error logging facility syslog syslogd bsd',
    notes: 'Three ways to generate log messages: kernel routines (log, read from /dev/klog), user processes and daemons calling syslog (sent to the UNIX domain socket /dev/log), and processes on other hosts over UDP port 514. syslogd reads /etc/syslog.conf to decide where messages go.',
    mermaid: `flowchart LR
  UP["User process / daemon<br/>syslog()"] --> DL["UNIX domain datagram socket<br/>/dev/log"]
  KR["Kernel routines<br/>log()"] --> KL["/dev/klog"]
  RH["Other hosts<br/>TCP/IP network"] --> UDP["UDP port 514"]
  DL --> SD["syslogd<br/>(reads /etc/syslog.conf)"]
  KL --> SD
  UDP --> SD
  SD --> O1["log files"]
  SD --> O2["logged-in user's terminal"]
  SD --> O3["syslogd on another host"]`
  },
  {
    id: 'bcs515c-daemon-rules',
    code: 'BCS515C',
    module: 5,
    title: 'Daemon coding rules',
    keywords: 'daemon coding rules characteristics transform normal process into daemon',
    notes: 'The steps that turn a normal process into a daemon, in order.',
    mermaid: `flowchart TD
  A["umask(0): reset file mode creation mask"] --> B["fork, parent exits<br/>(child is not a process group leader)"]
  B --> C["setsid: new session, no controlling terminal"]
  C --> D["chdir to root: do not hold a mounted file system busy"]
  D --> E["close all unneeded file descriptors"]
  E --> F["open /dev/null as descriptors 0, 1 and 2"]
  F --> G["log errors with syslog"]`
  },

  // ---------------- BCS515B Artificial Intelligence ----------------
  {
    id: 'bcs515b-agent-env',
    code: 'BCS515B',
    module: 1,
    title: 'Agent interacting with its environment through sensors and actuators',
    keywords: 'agent environment sensors actuators percepts actions agent function agent program',
    notes: 'The agent function maps percept sequences to actions; the agent program implements it on the agent architecture.',
    mermaid: `flowchart LR
  E["Environment"] -- "percepts" --> S["Sensors"]
  subgraph AG["Agent"]
    S --> F["Agent program ?<br/>(implements agent function)"]
    F --> A["Actuators"]
  end
  A -- "actions" --> E`
  },
  {
    id: 'bcs515b-simple-reflex',
    code: 'BCS515B',
    module: 1,
    title: 'Simple reflex agent',
    keywords: 'simple reflex agent condition action rules',
    notes: 'Acts only on the current percept using condition-action rules; works only in a fully observable environment.',
    mermaid: `flowchart LR
  E["Environment"] -- "percept" --> S["Sensors"]
  S --> W["What the world is like now"]
  W --> R["Condition-action rules"]
  R --> D["What action I should do now"]
  D --> A["Actuators"] -- "action" --> E`
  },
  {
    id: 'bcs515b-model-based',
    code: 'BCS515B',
    module: 1,
    title: 'Model-based reflex agent',
    keywords: 'model based reflex agent internal state how the world evolves',
    notes: 'Keeps internal state updated with "how the world evolves" and "what my actions do", so it handles partial observability.',
    mermaid: `flowchart LR
  E["Environment"] -- "percept" --> S["Sensors"]
  ST["State"] --> W["What the world is like now"]
  EV["How the world evolves"] --> W
  AC["What my actions do"] --> W
  S --> W
  W --> R["Condition-action rules"] --> D["What action I should do now"]
  D --> A["Actuators"] -- "action" --> E`
  },
  {
    id: 'bcs515b-goal-based',
    code: 'BCS515B',
    module: 1,
    title: 'Goal-based agent',
    keywords: 'goal based agent goals what it will be like if i do action',
    notes: 'Adds goals and predicts "what it will be like if I do action A", choosing actions that reach the goal (search and planning).',
    mermaid: `flowchart LR
  E["Environment"] -- "percept" --> S["Sensors"]
  ST["State"] --> W["What the world is like now"]
  EV["How the world evolves"] --> W
  AC["What my actions do"] --> W
  S --> W
  W --> P["What it will be like if I do action A"]
  P --> D["What action I should do now"]
  G["Goals"] --> D
  D --> A["Actuators"] -- "action" --> E`
  },
  {
    id: 'bcs515b-utility-based',
    code: 'BCS515B',
    module: 1,
    title: 'Utility-based agent',
    keywords: 'utility based agent utility how happy i will be',
    notes: 'Replaces goals with a utility function ("how happy I will be in such a state") so it can trade off conflicting goals and uncertainty.',
    mermaid: `flowchart LR
  E["Environment"] -- "percept" --> S["Sensors"]
  ST["State"] --> W["What the world is like now"]
  EV["How the world evolves"] --> W
  AC["What my actions do"] --> W
  S --> W
  W --> P["What it will be like if I do action A"]
  P --> U["How happy I will be in such a state"]
  UT["Utility"] --> U
  U --> D["What action I should do now"]
  D --> A["Actuators"] -- "action" --> E`
  },
  {
    id: 'bcs515b-learning-agent',
    code: 'BCS515B',
    module: 1,
    title: 'Learning agent',
    keywords: 'learning agent critic learning element performance element problem generator',
    notes: 'Four components: performance element, critic (against a performance standard), learning element and problem generator.',
    mermaid: `flowchart LR
  E["Environment"] -- "percepts" --> S["Sensors"]
  PS["Performance standard"] --> C["Critic"]
  S --> C
  C -- "feedback" --> L["Learning element"]
  L -- "changes" --> PE["Performance element"]
  PE -- "knowledge" --> L
  L -- "learning goals" --> PG["Problem generator"]
  PG --> PE
  S --> PE
  PE --> A["Actuators"] -- "actions" --> E`
  },
  {
    id: 'bcs515b-vacuum',
    code: 'BCS515B',
    module: 2,
    title: 'Vacuum world state space',
    keywords: 'vacuum world state space left right suck states problem formulation',
    notes: 'Two squares, each dirty or clean, agent in one of them: 2 x 2 x 2 = 8 states. Actions Left (L), Right (R), Suck (S); goal states have both squares clean.',
    mermaid: `flowchart LR
  s1["1: Agent A, A dirty, B dirty"] -- "R" --> s2["2: Agent B, A dirty, B dirty"]
  s2 -- "L" --> s1
  s1 -- "S" --> s5["5: Agent A, A clean, B dirty"]
  s2 -- "S" --> s4["4: Agent B, A dirty, B clean"]
  s5 -- "R" --> s6["6: Agent B, A clean, B dirty"]
  s6 -- "L" --> s5
  s6 -- "S" --> s8["8: Agent B, both clean (goal)"]
  s4 -- "L" --> s3["3: Agent A, A dirty, B clean"]
  s3 -- "R" --> s4
  s3 -- "S" --> s7["7: Agent A, both clean (goal)"]
  s7 -- "R" --> s8
  s8 -- "L" --> s7`
  },
  {
    id: 'bcs515b-problem-solving-agent',
    code: 'BCS515B',
    module: 2,
    title: 'Problem-solving agent and a well-defined problem',
    keywords: 'problem solving agent well defined problem five components initial state actions transition model goal test path cost formulate search execute',
    notes: 'Formulate goal, formulate problem, search, execute. A problem has five components: initial state, actions, transition model, goal test and path cost.',
    mermaid: `flowchart LR
  G["Formulate goal"] --> P["Formulate problem"] --> S["Search for a solution"] --> X["Execute the action sequence"]
  P --- C["Five components:<br/>1. initial state<br/>2. actions<br/>3. transition model RESULT(s, a)<br/>4. goal test<br/>5. path cost"]`
  },
  {
    id: 'bcs515b-tree-graph-search',
    code: 'BCS515B',
    module: 2,
    title: 'Tree search versus graph search',
    keywords: 'tree search graph search algorithm frontier explored set',
    notes: 'Graph search adds an explored set so repeated states are not expanded again. Performance is measured by completeness, optimality, time and space complexity.',
    mermaid: `flowchart TD
  I["Frontier = {initial state}"] --> L{"Frontier empty?"}
  L -- "yes" --> F["Return failure"]
  L -- "no" --> R["Remove a leaf node from the frontier"]
  R --> G{"Goal state?"}
  G -- "yes" --> S["Return solution"]
  G -- "no" --> X["Graph search only:<br/>add node to explored set"]
  X --> E["Expand node; add children to the frontier<br/>(graph search: only if not in frontier or explored set)"]
  E --> L`
  },
  {
    id: 'bcs515b-kb-agent',
    code: 'BCS515B',
    module: 3,
    title: 'Knowledge-based agent (TELL and ASK)',
    keywords: 'knowledge based agents tell ask knowledge base inference engine',
    notes: 'Each step: TELL the KB the percept, ASK the KB for the best action, TELL the KB the action taken. The inference engine is domain independent; the KB holds domain knowledge.',
    mermaid: `flowchart LR
  P["Percept"] -- "TELL(KB, MAKE-PERCEPT-SENTENCE(percept, t))" --> KB["Knowledge base<br/>(domain-specific content)"]
  KB -- "ASK(KB, MAKE-ACTION-QUERY(t))" --> IE["Inference engine<br/>(domain-independent algorithms)"]
  IE --> A["Action"]
  A -- "TELL(KB, MAKE-ACTION-SENTENCE(action, t)); t = t + 1" --> KB`
  },
  {
    id: 'bcs515b-wumpus',
    code: 'BCS515B',
    module: 3,
    title: 'Wumpus world (4 x 4 grid)',
    keywords: 'wumpus world grid propositional logic pit breeze stench gold peas',
    notes: 'The standard textbook layout: agent starts at [1,1] facing right; Wumpus at [1,3], gold at [2,3], pits at [3,1], [3,3] and [4,4]. Squares next to a pit have a breeze, squares next to the Wumpus have a stench. From R1 to R5 you can prove the Wumpus is at [1,3].',
    mermaid: `flowchart TB
  subgraph Row4["row 4"]
    direction LR
    a14["[1,4] stench"] --- a24["[2,4]"] --- a34["[3,4] breeze"] --- a44["[4,4] PIT"]
  end
  subgraph Row3["row 3"]
    direction LR
    a13["[1,3] WUMPUS"] --- a23["[2,3] GOLD, stench, breeze"] --- a33["[3,3] PIT"] --- a43["[4,3] breeze"]
  end
  subgraph Row2["row 2"]
    direction LR
    a12["[1,2] stench"] --- a22["[2,2]"] --- a32["[3,2] breeze"] --- a42["[4,2]"]
  end
  subgraph Row1["row 1"]
    direction LR
    a11["[1,1] START (agent)"] --- a21["[2,1] breeze"] --- a31["[3,1] PIT"] --- a41["[4,1] breeze"]
  end
  Row4 --- Row3 --- Row2 --- Row1`
  },
  {
    id: 'bcs515b-forward-chaining',
    code: 'BCS515B',
    module: 4,
    title: 'Forward chaining proof: West is a criminal',
    keywords: 'forward chaining proof criminal american sell weapons hostile nations first order definite clauses',
    notes: 'Bottom level holds the facts, each higher level is a rule firing: Missile(M1) gives Weapon(M1); Missile(M1) and Owns(Nono, M1) give Sells(West, M1, Nono); Enemy(Nono, America) gives Hostile(Nono); then Criminal(West).',
    mermaid: `flowchart BT
  A["American(West)"] --> C["Criminal(West)"]
  W["Weapon(M1)"] --> C
  S["Sells(West, M1, Nono)"] --> C
  H["Hostile(Nono)"] --> C
  M["Missile(M1)"] --> W
  M --> S
  O["Owns(Nono, M1)"] --> S
  E["Enemy(Nono, America)"] --> H`
  },
  {
    id: 'bcs515b-backward-chaining',
    code: 'BCS515B',
    module: 5,
    title: 'Backward chaining proof tree: West is a criminal',
    keywords: 'backward chaining algorithm example proof tree goal subgoals',
    notes: 'Start from the goal Criminal(West) and work down to known facts, left to right, depth first; the substitution grows as subgoals are solved: {x/West}, {y/M1}, {z/Nono}.',
    mermaid: `flowchart TD
  C["Criminal(West)"] --> A["American(West)<br/>{ } fact"]
  C --> W["Weapon(y)"]
  C --> S["Sells(West, M1, z)"]
  C --> H["Hostile(Nono)"]
  W --> M1["Missile(y)<br/>{y/M1} fact"]
  S --> M2["Missile(M1) fact"]
  S --> O["Owns(Nono, M1)<br/>{z/Nono} fact"]
  H --> E["Enemy(Nono, America) fact"]`
  },
  {
    id: 'bcs515b-knowledge-engineering',
    code: 'BCS515B',
    module: 4,
    title: 'Knowledge engineering process (seven steps)',
    keywords: 'knowledge engineering process seven steps digital circuit electronic circuits domain',
    notes: 'The seven steps, illustrated with the one-bit full adder circuit (XOR, AND, OR gates).',
    mermaid: `flowchart TD
  S1["1. Identify the task"] --> S2["2. Assemble the relevant knowledge"] --> S3["3. Decide on a vocabulary of predicates, functions and constants"]
  S3 --> S4["4. Encode general knowledge about the domain"] --> S5["5. Encode a description of the specific problem instance"]
  S5 --> S6["6. Pose queries to the inference procedure and get answers"] --> S7["7. Debug the knowledge base"]`
  },
  {
    id: 'bcs515b-planning-graph',
    code: 'BCS515B',
    module: 5,
    title: 'Planning graph (have cake and eat cake)',
    keywords: 'planning graph levels state action mutex graphplan',
    notes: 'Alternating state levels S0, S1, S2 and action levels A0, A1, including persistence (no-op) actions; mutex links join actions or literals that cannot occur together. The graph levels off when two consecutive levels are identical.',
    mermaid: `flowchart LR
  subgraph S0["S0"]
    h0["Have(Cake)"]
    e0["not Eaten(Cake)"]
  end
  subgraph A0["A0"]
    eat0["Eat(Cake)"]
    p1["no-op"]
    p2["no-op"]
  end
  subgraph S1["S1"]
    h1["Have(Cake)"]
    nh1["not Have(Cake)"]
    e1["Eaten(Cake)"]
    ne1["not Eaten(Cake)"]
  end
  subgraph A1["A1"]
    bake["Bake(Cake)"]
    eat1["Eat(Cake)"]
  end
  h0 --> eat0
  h0 --> p1 --> h1
  e0 --> p2 --> ne1
  eat0 --> nh1
  eat0 --> e1
  nh1 --> bake
  h1 --> eat1
  eat0 -. "mutex" .- p1`
  },
  {
    id: 'bcs515b-blocks-world',
    code: 'BCS515B',
    module: 5,
    title: 'Blocks world: initial and goal state',
    keywords: 'blocks world classical planning stack unstack pddl initial goal',
    notes: 'Initial: On(A, Table), On(B, Table), On(C, A). Goal: On(A, B) and On(B, C). Action Move(b, x, y) with precondition On(b, x), Clear(b), Clear(y) and effect On(b, y), Clear(x), not On(b, x), not Clear(y).',
    mermaid: `flowchart LR
  subgraph Start["Start state"]
    direction TB
    C1["C"] --- A1["A"]
    B1["B"]
    T1["Table"]
    A1 --- T1
    B1 --- T1
  end
  subgraph Goal["Goal state"]
    direction TB
    A2["A"] --- B2["B"] --- C2["C"] --- T2["Table"]
  end
  Start -- "MoveToTable(C, A), Move(B, Table, C), Move(A, Table, B)" --> Goal`
  },

  // ---------------- BCS503 Theory of Computation ----------------
  {
    id: 'bcs503-dfa-01',
    example: true, // a model or worked example: not the answer to a 'design ... for L' question
    code: 'BCS503',
    module: 1,
    title: 'DFA example: strings over {0,1} ending in 01',
    keywords: 'dfa deterministic finite automata design strings ending transition diagram',
    notes: 'Show the 5-tuple (Q, Σ, δ, q0, F), the transition diagram and the transition table. States remember the useful suffix seen so far.',
    mermaid: `stateDiagram-v2
  direction LR
  [*] --> q0
  q0 --> q1 : 0
  q0 --> q0 : 1
  q1 --> q1 : 0
  q1 --> q2 : 1
  q2 --> q1 : 0
  q2 --> q0 : 1
  q2 --> [*]
  note right of q2 : final (accepting) state`
  },
  {
    id: 'bcs503-nfa-dfa',
    code: 'BCS503',
    module: 1,
    title: 'NFA to DFA: subset construction',
    keywords: 'nfa dfa conversion subset construction epsilon closure enosure',
    notes: 'Start from the epsilon-closure of the start state; each DFA state is a set of NFA states; a DFA state is final if it contains any NFA final state.',
    mermaid: `flowchart LR
  N["NFA (Q, Σ, δ, q0, F)"] --> E["Start DFA state = ECLOSE(q0)"]
  E --> T["For each DFA state S and symbol a:<br/>δD(S, a) = ECLOSE( union of δ(p, a) for p in S )"]
  T --> R{"New set of states?"}
  R -- "yes, add it" --> T
  R -- "no more" --> F["DFA final states = sets containing<br/>an NFA final state"]`
  },
  {
    id: 'bcs503-pda',
    example: true, // a model or worked example: not the answer to a 'design ... for L' question
    code: 'BCS503',
    module: 3,
    title: 'Pushdown automaton model',
    keywords: 'pushdown automata pda model stack finite control input tape',
    notes: 'A PDA is an epsilon-NFA with a stack: P = (Q, Σ, Γ, δ, q0, Z0, F). Each move reads an input symbol (or epsilon) and the stack top, changes state and replaces the top with a string.',
    mermaid: `flowchart LR
  IN["Input tape: a a b b ..."] --> FC["Finite state control"]
  FC -- "push / pop" --> ST["Stack<br/>Z0 at the bottom"]
  ST --> FC
  FC --> ACC["Accept / reject<br/>(final state or empty stack)"]`
  },
  {
    id: 'bcs503-tm',
    example: true, // a model or worked example: not the answer to a 'design ... for L' question
    code: 'BCS503',
    module: 5,
    title: 'Turing machine model',
    keywords: 'turing machine model tape head finite control instantaneous description',
    notes: 'Infinite tape of cells with blanks, a read/write head that moves L or R, and finite control: M = (Q, Σ, Γ, δ, q0, B, F). δ(q, X) = (p, Y, D).',
    mermaid: `flowchart TB
  T["Tape: ... B | a | b | X | a | B ...  (infinite, B = blank)"]
  H["Read / write head (moves L or R)"] --> T
  FC["Finite control (state q)"] --> H
  FC --- D["δ(q, X) = (p, Y, D): new state, symbol written, direction"]`
  },

  // ---------------- BCS502 Computer Networks ----------------
  {
    id: 'bcs502-osi-tcpip',
    code: 'BCS502',
    module: 1,
    title: 'OSI model versus TCP/IP protocol suite',
    keywords: 'osi model tcp ip protocol suite layers comparison',
    notes: 'Seven OSI layers against five TCP/IP layers: the OSI session, presentation and application layers map to the TCP/IP application layer.',
    mermaid: `flowchart LR
  subgraph OSI["OSI model"]
    direction TB
    o7["7 Application"] --- o6["6 Presentation"] --- o5["5 Session"] --- o4["4 Transport"] --- o3["3 Network"] --- o2["2 Data link"] --- o1["1 Physical"]
  end
  subgraph TCP["TCP/IP suite"]
    direction TB
    t5["Application<br/>HTTP, FTP, SMTP, DNS"] --- t4["Transport<br/>TCP, UDP, SCTP"] --- t3["Network<br/>IP, ICMP, IGMP"] --- t2["Data link"] --- t1["Physical"]
  end
  o7 -.- t5
  o4 -.- t4
  o3 -.- t3`
  },
  {
    id: 'bcs502-tcp-handshake',
    code: 'BCS502',
    module: 4,
    title: 'TCP connection establishment (three-way handshake)',
    keywords: 'tcp connection establishment three way handshake syn ack',
    notes: 'SYN (seq = x), SYN + ACK (seq = y, ack = x + 1), ACK (ack = y + 1). Termination uses FIN segments.',
    mermaid: `sequenceDiagram
  participant C as Client (active open)
  participant S as Server (passive open)
  C->>S: SYN, seq = x
  S->>C: SYN + ACK, seq = y, ack = x + 1
  C->>S: ACK, seq = x + 1, ack = y + 1
  Note over C,S: connection established, data transfer`
  },
  {
    id: 'bcs502-csma-cd',
    code: 'BCS502',
    module: 2,
    title: 'CSMA/CD flow',
    keywords: 'csma cd carrier sense multiple access collision detection flow diagram',
    notes: 'Sense the carrier, transmit while listening, on collision send a jam signal and back off for a random (binary exponential) time; give up after Kmax attempts.',
    mermaid: `flowchart TD
  S(("Station has a frame")) --> K["K = 0"] --> C{"Channel idle?<br/>(persistence strategy)"}
  C -- "no" --> C
  C -- "yes" --> T["Transmit and receive"]
  T --> D{"Collision detected?"}
  D -- "no" --> OK["Success"]
  D -- "yes" --> J["Send jam signal; K = K + 1"]
  J --> L{"K > Kmax (15)?"}
  L -- "yes" --> AB["Abort"]
  L -- "no" --> B["Wait random backoff:<br/>R x Tp, R from 0 to 2^K - 1"] --> C`
  },
  {
    id: 'bcs502-csma-ca',
    code: 'BCS502',
    module: 2,
    title: 'CSMA/CA flow (wireless LANs)',
    keywords: 'csma ca carrier sense multiple access collision avoidance ifs contention window rts cts acknowledgment flow diagram',
    notes: 'Used where collisions cannot be detected (wireless). Wait an IFS while the channel is idle, then a random number of slots from the contention window (counting only idle slots), send, and wait for an ACK; no ACK in time means back off with a larger window.',
    mermaid: `flowchart TD
  S(("Station has a frame")) --> K["K = 0"] --> C{"Channel idle?"}
  C -- "no" --> C
  C -- "yes" --> I["Wait IFS time"] --> I2{"Still idle?"}
  I2 -- "no" --> C
  I2 -- "yes" --> R["Choose random R from 0 to 2^K - 1;<br/>wait R slots (timer stops when busy)"]
  R --> T["Send frame (optionally RTS / CTS first)"]
  T --> A{"ACK received before time-out?"}
  A -- "yes" --> OK["Success"]
  A -- "no" --> N["K = K + 1"] --> L{"K > Kmax?"}
  L -- "yes" --> AB["Abort"]
  L -- "no" --> C`
  },
  {
    id: 'bcs502-dns',
    code: 'BCS502',
    module: 5,
    title: 'DNS name resolution',
    keywords: 'dns domain name system resolution recursive iterative resolver',
    notes: 'The resolver asks the local DNS server, which asks root, then top-level domain, then authoritative servers (iterative) and returns the IP address (recursive to the host).',
    mermaid: `sequenceDiagram
  participant H as Host resolver
  participant L as Local DNS server
  participant R as Root server
  participant T as TLD server (.com)
  participant A as Authoritative server
  H->>L: query www.example.com
  L->>R: query
  R-->>L: refer to .com TLD
  L->>T: query
  T-->>L: refer to example.com server
  L->>A: query
  A-->>L: IP address
  L-->>H: IP address`
  },

  // ---------------- BCS515A Computer Graphics ----------------
  {
    id: 'bcs515a-pipeline',
    code: 'BCS515A',
    module: 1,
    title: 'Graphics pipeline (programmable pipeline)',
    keywords: 'graphics pipeline architecture vertex processing clipping primitive assembly rasterization fragment processing',
    notes: 'Vertices go through vertex processing, clipping and primitive assembly, rasterization and fragment processing to pixels in the frame buffer.',
    mermaid: `flowchart LR
  V["Vertices"] --> VP["Vertex processor<br/>transformations, colour"] --> CP["Clipper and<br/>primitive assembler"] --> R["Rasterizer"] --> FP["Fragment processor<br/>colour, depth, texture"] --> P["Pixels<br/>(frame buffer)"]`
  },
  {
    id: 'bcs515a-crt',
    code: 'BCS515A',
    module: 1,
    title: 'Cathode ray tube (CRT)',
    keywords: 'cathode ray tube crt electron gun deflection phosphor raster',
    notes: 'Electron gun (heater, cathode, control grid), focusing system, vertical and horizontal deflection plates, phosphor-coated screen. Refresh is needed because phosphor glow decays.',
    mermaid: `flowchart LR
  H["Heater + cathode<br/>(electron gun)"] --> G["Control grid<br/>(intensity)"] --> F["Focusing system"] --> V["Vertical deflection plates"] --> D["Horizontal deflection plates"] --> S["Phosphor-coated screen<br/>glows where the beam hits"]`
  },
  {
    id: 'bcs515a-synthetic-camera',
    code: 'BCS515A',
    module: 1,
    title: 'Synthetic camera model',
    keywords: 'synthetic camera model imaging system projection plane center of projection',
    notes: 'Objects are projected onto the projection (image) plane through the center of projection (the lens); a clipping window limits the image. Object specification is independent of viewer specification.',
    mermaid: `flowchart LR
  O["Object in 3D"] -- "projector lines" --> PP["Projection plane<br/>(image plane, clipping window)"]
  PP --> COP["Center of projection<br/>(camera lens)"]`
  },
  {
    id: 'bcs515a-cohen-sutherland',
    code: 'BCS515A',
    module: 5,
    title: 'Cohen-Sutherland outcodes',
    keywords: 'cohen sutherland line clipping outcode region code clipping window',
    notes: 'Each endpoint gets a 4-bit code (top, bottom, right, left). Both 0000: accept; bitwise AND not 0000: reject; otherwise clip against an edge and repeat.',
    mermaid: `flowchart TB
  subgraph Top["y > ymax"]
    direction LR
    t1["1001"] --- t2["1000"] --- t3["1010"]
  end
  subgraph Mid["ymin <= y <= ymax"]
    direction LR
    m1["0001"] --- m2["0000<br/>clipping window"] --- m3["0010"]
  end
  subgraph Bot["y < ymin"]
    direction LR
    b1["0101"] --- b2["0100"] --- b3["0110"]
  end
  Top --- Mid --- Bot`
  },

  // ---------------- BCS508 Environmental Studies ----------------
  {
    id: 'bcs508-food-chain',
    code: 'BCS508',
    module: 1,
    title: 'Food chain and energy flow in an ecosystem',
    keywords: 'food chain food web energy flow ecosystem producers consumers decomposers trophic',
    notes: 'Energy flows one way from the sun through trophic levels (about 10% passes on); nutrients cycle back through decomposers.',
    mermaid: `flowchart LR
  SUN["Sun"] --> P["Producers<br/>green plants"] --> H["Primary consumers<br/>herbivores"] --> C1["Secondary consumers<br/>carnivores"] --> C2["Tertiary consumers"]
  P --> D["Decomposers<br/>bacteria, fungi"]
  H --> D
  C1 --> D
  C2 --> D
  D -. "nutrients recycled" .-> P`
  },
  {
    id: 'bcs508-swm',
    code: 'BCS508',
    module: 4,
    title: 'Functional elements of solid waste management',
    keywords: 'functional elements solid waste management generation collection transfer processing disposal',
    notes: 'Six functional elements in order; final step is disposal (sanitary landfill).',
    mermaid: `flowchart LR
  G["Waste generation"] --> H["Handling, segregation,<br/>storage at source"] --> C["Collection"] --> T["Transfer and transport"] --> P["Processing and recovery"] --> D["Disposal<br/>(sanitary landfill)"]`
  }
];

/**
 * Prescribed textbooks from the official VTU syllabus. Diagrams follow these books' figures
 * (same boxes, labels and arrow order); the app shows the real page when the PDF is in the vault.
 */
const TEXTBOOKS = {
  BCS501: (m) => (m <= 3 ? 'Pressman, Software Engineering: A Practitioner’s Approach (TB1)' : 'Hughes & Cotterell, Software Project Management (TB2)'),
  BCS515C: (m) => (m <= 2 ? 'Sumitabha Das, UNIX Concepts and Applications (TB1)' : 'Stevens & Rago, Advanced Programming in the UNIX Environment (TB2)'),
  BCS515B: () => 'Russell & Norvig, Artificial Intelligence: A Modern Approach',
  BCS503: () => 'Hopcroft, Motwani & Ullman, Introduction to Automata Theory, Languages and Computation',
  BCS502: () => 'Forouzan, Data Communications and Networking',
  BCS515A: (m) => (m <= 4 ? 'Edward Angel, Interactive Computer Graphics (TB1)' : 'Angel (TB1) / Hearn & Baker, Computer Graphics (TB2)'),
  BCS508: () => 'BCS508 prescribed textbook (TB1 in the VTU syllabus)'
};
for (const d of VTU_DIAGRAMS) d.source = TEXTBOOKS[d.code]?.(d.module) || 'VTU prescribed textbook';
