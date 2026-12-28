/**
 * Semester 5 module contents checked against VTU's official 2022-scheme syllabus
 * (https://vtu.ac.in/pdf/2022_3to8/3csesyll.pdf). The older built-in entries had the wrong module
 * order for BCS501, BCS502, BCS503 and BCS515B, which made every past paper look off-syllabus.
 * Topics are short headings for search and the Exam Predictor, not the full official wording.
 */
const m = (number, title, topics) => ({ number, title, topics });

export const OFFICIAL_SEM5 = {
  BCS501: {
    title: 'Software Engineering & Project Management',
    category: 'PCC (Professional Core)',
    credits: 3,
    modules: [
      m(1, 'Software and Software Engineering, Process Models', [
        'Nature of software, unique nature of WebApps, software engineering, the software process, software engineering practice, software myths',
        'Generic process model, process assessment, prescriptive process models: waterfall, incremental, evolutionary (prototyping, spiral), concurrent models',
        'Specialized process models, Unified Process, personal and team process models'
      ]),
      m(2, 'Understanding Requirements and Requirements Modeling', [
        'Requirements engineering tasks, establishing the groundwork, eliciting requirements, quality function deployment',
        'Developing use cases, building the analysis model, negotiating and validating requirements',
        'Scenario-based modeling, UML models that supplement use cases (activity, swimlane), class-based modeling, CRC modeling',
        'Flow-oriented modeling, behavioral modeling (state and sequence diagrams)'
      ]),
      m(3, 'Agile Development and Principles that Guide Practice', [
        'What is agility, agility and the cost of change, agile process, agility principles',
        'Extreme Programming (XP): values, process, industrial XP',
        'Other agile process models: Adaptive Software Development, Scrum, DSDM, Crystal, FDD, Lean, Agile Modeling, Agile Unified Process; toolset for the agile process',
        'Software engineering knowledge, core principles, principles that guide each framework activity'
      ]),
      m(4, 'Introduction to Project Management and Project Evaluation', [
        'Project and its importance, software projects versus other projects, contract management, activities covered by software project management',
        'Plans, methods and methodologies, categories of software projects, stakeholders, setting objectives, business case, project success and failure',
        'Management and management control, project management life cycle, traditional versus modern project management practices',
        'Project evaluation: strategic assessment, cost-benefit evaluation techniques, risk evaluation'
      ]),
      m(5, 'Software Quality and Software Estimation', [
        'Place of software quality in project management, importance of software quality, defining software quality, ISO 9126, product and process metrics',
        'Product versus process quality management, quality management systems, process capability models (CMM), techniques to enhance software quality, software reliability',
        'Software project estimation: observations on estimation, decomposition techniques, empirical estimation models, COCOMO II'
      ])
    ]
  },
  BCS502: {
    title: 'Computer Networks',
    category: 'IPCC (Integrated Professional Core)',
    credits: 4,
    modules: [
      m(1, 'Introduction, Network Models and Physical Layer', [
        'Data communications, networks, network types, TCP/IP protocol suite, OSI model',
        'Guided media: twisted pair, coaxial, fiber optic cable; unguided media: radio waves, microwaves, infrared',
        'Switching: packet switching, datagram networks, virtual circuit networks'
      ]),
      m(2, 'Data Link Layer', [
        'Error detection and correction: block coding, cyclic codes (CRC), checksum',
        'Data link control: DLC services, data link layer protocols, HDLC, Point-to-Point Protocol (PPP)',
        'Media access control: random access (ALOHA, CSMA, CSMA/CD, CSMA/CA)'
      ]),
      m(3, 'Network Layer', [
        'Network layer services, packet switching, IPv4 addresses, IPv4 datagram format',
        'Routing algorithms: distance vector, link state, path vector',
        'Unicast routing protocols: RIP, OSPF, BGP; multicast routing (MOSPF); IPv6 addressing and protocol'
      ]),
      m(4, 'Transport Layer', [
        'Transport layer services, process-to-process communication, connectionless and connection-oriented protocols',
        'User Datagram Protocol (UDP)',
        'Transmission Control Protocol (TCP): services, features, segment, connection, flow control, error control, congestion control'
      ]),
      m(5, 'Application Layer', [
        'Client-server programming, World Wide Web and HTTP, FTP',
        'Electronic mail (SMTP, POP, IMAP), TELNET, Secure Shell (SSH), Domain Name System (DNS)'
      ])
    ]
  },
  BCS503: {
    title: 'Theory of Computation',
    category: 'PCC (Professional Core)',
    credits: 4,
    modules: [
      m(1, 'Finite Automata', [
        'Introduction to finite automata, central concepts: alphabets, strings, languages',
        'Deterministic finite automata (DFA), nondeterministic finite automata (NFA), NFA to DFA conversion',
        'An application: text search, finite automata with epsilon-transitions, epsilon-NFA to DFA'
      ]),
      m(2, 'Regular Expressions and Regular Languages', [
        'Regular expressions, finite automata and regular expressions, converting DFA to regular expression, regular expression to epsilon-NFA',
        'Proving languages not regular: pumping lemma for regular languages',
        'Closure properties of regular languages, equivalence and minimization of automata'
      ]),
      m(3, 'Context-Free Grammars and Pushdown Automata', [
        'Context-free grammars, derivations, parse trees, ambiguity in grammars and languages',
        'Pushdown automata (PDA), languages of a PDA: acceptance by final state and empty stack',
        'Equivalence of PDAs and CFGs (grammar to PDA), deterministic PDAs'
      ]),
      m(4, 'Properties of Context-Free Languages', [
        'Normal forms: eliminating useless symbols, epsilon-productions and unit productions, Chomsky Normal Form',
        'Pumping lemma for context-free languages',
        'Closure properties of context-free languages'
      ]),
      m(5, 'Turing Machines and Undecidability', [
        'Turing machine notation, instantaneous descriptions, language of a TM, programming techniques for TMs',
        'Extensions to the basic TM: multitape and nondeterministic TMs',
        'Undecidability: a language that is not recursively enumerable, an undecidable problem that is RE'
      ])
    ]
  },
  BCS508: {
    title: 'Environmental Studies and E-Waste Management',
    category: 'AEC (Ability Enhancement Course, MCQ exam)',
    credits: 1,
    modules: [
      m(1, 'Ecosystems and Sustainability', [
        'Environment, ecosystem structure and function, producers, consumers, decomposers, food chain, food web, energy flow',
        'Types of ecosystems: forest, grassland, desert, aquatic (pond, lake, ocean, wetland)',
        'Sustainability, sustainable development goals (SDG) and targets'
      ]),
      m(2, 'Natural Resources and Energy', [
        'Water resources, groundwater, water quality, water-borne diseases, fluoride and nitrate problems',
        'Conventional energy sources: fossil fuels, hydel power',
        'Non-conventional energy: solar, wind, tidal, ocean thermal energy conversion (OTEC), hydrogen'
      ]),
      m(3, 'Environmental Pollution', [
        'Water pollution: sources, impacts, preventive measures, Water Act 1974',
        'Noise pollution: sources, decibel, impacts, control',
        'Air pollution: primary and secondary pollutants, acid rain, greenhouse effect, Air Act 1981, public health aspects'
      ]),
      m(4, 'Waste Management and Environmental Legislation', [
        'Solid waste: municipal solid waste, functional elements of solid waste management, Solid Waste Management Rules 2016',
        'Biomedical waste: categories, colour-coded bins, treatment and disposal, Biomedical Waste Management Rules 2016'
      ]),
      m(5, 'E-Waste Management', [
        'E-waste: composition, hazardous substances (lead, mercury, cadmium), health and environmental effects',
        'Principles of e-waste management, recycling and recovery of precious metals',
        'E-Waste (Management and Handling) Rules 2011, E-Waste (Management) Rules 2022, extended producer responsibility'
      ])
    ]
  },
  BCS515A: {
    title: 'Computer Graphics',
    category: 'PEC (Professional Elective)',
    credits: 3,
    modules: [
      m(1, 'Graphics Systems and Models', [
        'Applications of computer graphics, a graphics system, images: physical and synthetic, imaging systems',
        'Synthetic camera model, programmer interface, graphics architectures, programmable pipelines, performance characteristics'
      ]),
      m(2, 'Input and Interaction', [
        'Interaction, input devices, physical and logical devices, input modes (request, sample, event)',
        'Clients and servers, display lists, display lists and modeling, programming event-driven input, menus'
      ]),
      m(3, 'Geometric Objects and Transformations', [
        'Frames in OpenGL, modeling a colored cube',
        'Affine transformations, translation, rotation and scaling, transformations in homogeneous coordinates, concatenation of transformations'
      ]),
      m(4, 'Viewing and Lighting', [
        'Classical and computer viewing, viewing with a computer',
        'Light and matter, light sources, the Phong lighting model, polygonal shading'
      ]),
      m(5, 'Clipping and Rasterization', [
        'Clipping, Cohen-Sutherland and Liang-Barsky line clipping, polygon clipping',
        'Line drawing algorithms (DDA, Bresenham), circle drawing algorithms'
      ])
    ]
  },
  BCS515B: {
    title: 'Artificial Intelligence',
    category: 'PEC (Professional Elective)',
    credits: 3,
    modules: [
      m(1, 'Introduction and Intelligent Agents', [
        'What is AI, the state of the art, foundations and history of AI',
        'Agents and environments, concept of rationality, PEAS, nature of environments',
        'Structure of agents: simple reflex, model-based reflex, goal-based, utility-based and learning agents'
      ]),
      m(2, 'Problem Solving by Searching', [
        'Problem-solving agents, well-defined problems, example problems (vacuum world, 8-puzzle, 8-queens)',
        'Searching for solutions: tree search and graph search, measuring performance',
        'Uninformed search: breadth-first, uniform-cost, depth-first, depth-limited, iterative deepening, bidirectional search'
      ]),
      m(3, 'Informed Search and Logical Agents', [
        'Informed (heuristic) search: greedy best-first search, A* search, heuristic functions',
        'Knowledge-based agents, the Wumpus world, logic',
        'Propositional logic, propositional theorem proving'
      ]),
      m(4, 'First-Order Logic', [
        'Representation revisited, syntax and semantics of first-order logic, using first-order logic (assertions, queries, kinship domain, numbers, sets, lists)',
        'Knowledge engineering in first-order logic (electronic circuits example)',
        'Propositional versus first-order inference, unification and lifting, forward chaining'
      ]),
      m(5, 'Inference and Classical Planning', [
        'Backward chaining, resolution',
        'Definition of classical planning, blocks world, algorithms for planning as state-space search (forward and backward)',
        'Planning graphs'
      ])
    ]
  },
  BCS515C: {
    title: 'Unix System Programming',
    category: 'PEC (Professional Elective)',
    credits: 3,
    modules: [
      m(1, 'Introduction to UNIX and File System', [
        'UNIX architecture, kernel and shell, features of UNIX, internal and external commands',
        'Basic commands: man, cal, date, echo, printf, who, passwd, pwd, cd, ls, cat',
        'File types, the parent-child relationship, absolute and relative pathnames, file and directory handling commands'
      ]),
      m(2, 'File Attributes, Shell and Shell Programming', [
        'File attributes, ls -l, file permissions, chmod (relative and absolute), directory permissions',
        'The shell, wild cards, escaping and quoting, redirection, three standard files, pipes, tee',
        'grep and regular expressions (basic and extended), egrep',
        'Shell programming: variables, read, command line arguments, exit status, logical operators, if, case, test, expr, while, for, here document, trap'
      ]),
      m(3, 'UNIX Standards, File I/O and Process Environment', [
        'UNIX standardization and implementations',
        'File I/O: file descriptors, open, creat, read, write, close, lseek, fcntl',
        'Files and directories: stat, access, umask, chmod, mkdir, rmdir, reading directories',
        'Process environment: main function, process termination, memory layout of a C program, setjmp and longjmp, getrlimit and setrlimit'
      ]),
      m(4, 'Process Control and Interprocess Communication', [
        'Process identifiers, fork, vfork, exit, wait and waitpid, race conditions, exec functions',
        'Pipes, popen and pclose, FIFOs and client-server communication',
        'System V IPC: message queues, semaphores, shared memory'
      ]),
      m(5, 'Signals and Daemon Processes', [
        'Signal concepts, signal function, sigprocmask, sigaction, sigsetjmp and siglongjmp, system and sleep functions',
        'Daemon characteristics, coding rules, error logging (syslog), client-server model'
      ])
    ]
  },
  BCS515D: {
    title: 'Distributed Systems',
    category: 'PEC (Professional Elective)',
    credits: 3,
    modules: [
      m(1, 'Characterization and Remote Invocation', [
        'Characteristics of distributed systems, challenges',
        'Remote invocation: request-reply protocols, remote procedure call (RPC), remote method invocation (RMI)'
      ]),
      m(2, 'Distributed File Systems and Name Services', [
        'Distributed file system architecture, Sun Network File System',
        'Name services, Domain Name System, directory services'
      ]),
      m(3, 'Time and Global States', [
        'Clocks, events and process states, synchronizing physical clocks (Cristian, Berkeley, NTP)',
        'Logical time and logical clocks (Lamport, vector clocks), global states'
      ]),
      m(4, 'Coordination and Agreement', [
        'Distributed mutual exclusion, elections (ring and bully algorithms)',
        'Coordination in group communication, consensus and related problems'
      ]),
      m(5, 'Distributed Transactions', [
        'Flat and nested distributed transactions, atomic commit protocols (two-phase commit)',
        'Concurrency control in distributed transactions, distributed deadlocks, transaction recovery, introduction to replication'
      ])
    ]
  }
};

/** Put the official module lists into semester 5, adding courses the old data missed */
export function applyOfficialSem5(syllabus) {
  const sem = syllabus.semesters.find((s) => s.semester === 5);
  if (!sem) return;
  for (const [code, fix] of Object.entries(OFFICIAL_SEM5)) {
    const subj = sem.subjects.find((s) => s.code === code);
    if (subj) subj.modules = fix.modules;
    else sem.subjects.push({ code, cieMarks: 50, seeMarks: 50, ...fix });
  }
}
