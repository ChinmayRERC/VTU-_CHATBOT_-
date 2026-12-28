import { applyOfficialSem5 } from './officialSem5.js';

export const VTU_CSE_2022_SYLLABUS = {
  university: "Visvesvaraya Technological University (VTU), Belagavi",
  stream: "B.E. / B.Tech in Computer Science and Engineering (CSE)",
  scheme: "2022 CBCS Scheme (NEP-2020 Aligned)",
  officialSource: "https://vtu.ac.in/en/b-e-scheme-syllabus/",
  semesters: [
    {
      semester: 1,
      title: "Semester 1 (CSE Stream — Physics Cycle)",
      credits: 20,
      subjects: [
        {
          code: "BMATS101",
          title: "Mathematics-I for CSE Stream",
          category: "ASC (Integrated Calculus & Linear Algebra)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Calculus",
              topics: [
                "Introduction to polar coordinates and curves",
                "Angle between the radius vector and the tangent, angle between two curves",
                "Pedal equations, Curvature and Radius of curvature in Cartesian, Parametric, Polar and Pedal forms",
                "Self-study: Center and circle of curvature, evolutes and involutes"
              ]
            },
            {
              number: 2,
              title: "Series Expansion and Multivariable Calculus",
              topics: [
                "Taylor's and Maclaurin's series expansion for one variable",
                "Indeterminate forms: L'Hospital's rule (0/0, ∞/∞, 0×∞, ∞-∞, 0^0, ∞^0, 1^∞)",
                "Partial differentiation, total derivative, differentiation of composite and implicit functions",
                "Jacobians and their properties, Maxima and minima for a function of two variables, Method of Lagrange multipliers"
              ]
            },
            {
              number: 3,
              title: "Ordinary Differential Equations (ODEs) of First Order",
              topics: [
                "Linear and Bernoulli's differential equations",
                "Exact and reducible to exact differential equations with integrating factors",
                "Orthogonal trajectories in Cartesian and polar forms",
                "Nonlinear differential equations: Introduction to general and singular solutions, Clairaut's equations"
              ]
            },
            {
              number: 4,
              title: "Modular Arithmetic",
              topics: [
                "Introduction to Congruences, Linear Congruences, The Remainder theorem",
                "Solving system of linear congruences using Chinese Remainder Theorem (CRT)",
                "Euclidean Algorithm, Fermat's Little Theorem, Euler's Theorem",
                "Applications to RSA Cryptography algorithm, encryption and decryption"
              ]
            },
            {
              number: 5,
              title: "Linear Algebra",
              topics: [
                "Elementary row transformations, Rank of a matrix (Echelon form, Normal form)",
                "Consistency of system of linear equations (homogeneous and non-homogeneous), Gauss elimination, Gauss-Jordan and Gauss-Seidel methods",
                "Eigenvalues and Eigenvectors, Rayleigh's power method to find dominant eigenvalue and eigenvector",
                "Self-study: Solution of system of equations by LU decomposition"
              ]
            }
          ],
          sampleQuestions: [
            "Find the angle between the curves r = a(1 + cos θ) and r = b(1 - cos θ).",
            "State and apply Euler's theorem and Fermat's Little Theorem in Modular Arithmetic with an RSA encryption numerical example.",
            "Solve the system of linear equations using Gauss-Seidel iterative method and find dominant eigenvalue using Rayleigh's Power Method."
          ]
        },
        {
          code: "BPHYS102",
          title: "Applied Physics for CSE Stream",
          category: "ASC (Integrated Physics + Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Laser and Optical Fibers",
              topics: [
                "Interaction of radiation with matter (induced absorption, spontaneous and stimulated emission)",
                "Einstein's A and B coefficients and expression for energy density",
                "Requisites of a Laser system, Conditions for Laser action, CO2 Laser and Semiconductor Laser",
                "Optical Fibers: Propagation mechanism, TIR, Acceptance angle, Numerical Aperture (NA), Fractional index change, Modes of propagation, Attenuation and point-to-point communication"
              ]
            },
            {
              number: 2,
              title: "Quantum Mechanics",
              topics: [
                "de Broglie hypothesis and matter waves, Phase velocity and Group velocity",
                "Heisenberg's uncertainty principle and its application (non-existence of electron inside the nucleus)",
                "Principle of Complementarity, Wave function, Max Born's statistical interpretation and normalization",
                "Time-independent Schrödinger wave equation, Particle in one-dimensional infinite potential well (Eigenvalues and Eigenfunctions)"
              ]
            },
            {
              number: 3,
              title: "Quantum Computing",
              topics: [
                "Principles of Quantum Information & Quantum Computing, Moore's law & its end",
                "Differences between Classical and Quantum computing, Concept of Qubit and its properties",
                "Representation of Qubit by Bloch Sphere, Single and Two Qubits, Extension to N Qubits",
                "Dirac representation and matrix operations, Pauli Matrices, Quantum Gates: Single Qubit Gates (X, Y, Z, Hadamard, Phase, T) and Multiple Qubit Gates (CNOT, Swap, Toffoli)"
              ]
            },
            {
              number: 4,
              title: "Electrical Properties of Materials and Superconductivity",
              topics: [
                "Quantum free electron theory: Fermi energy, Fermi factor, variation of Fermi factor with temperature",
                "Failures of classical free electron theory, Merits of Quantum free electron theory, Density of States",
                "Superconductivity: Temperature dependence of resistivity, Meissner's effect, Critical field, Type-I and Type-II superconductors",
                "BCS theory (qualitative), High-temperature superconductors, Josephson junction, SQUID, Maglev"
              ]
            },
            {
              number: 5,
              title: "Physics of Animation",
              topics: [
                "Taxonomy of physics-based animation methods, Frames, Frames per Second (FPS), Size and Scale, Weight and Strength, Motion and Timing in Animations",
                "Constant Force and Acceleration, The Odd Rule, Odd-rule multipliers, Motion Graphs",
                "Examples of Character Animation: Jumping, Parts of Jump, Jump Magnification, Stop Time, Walking",
                "Statistical Physics for Computing: Descriptive statistics, Poisson distribution and Monte-Carlo method"
              ]
            }
          ],
          sampleQuestions: [
            "Derive the expression for energy density of radiation in terms of Einstein's A and B coefficients.",
            "Set up the time-independent Schrödinger wave equation and solve it for a particle in a 1D infinite potential well.",
            "Explain Single Qubit gates (Pauli X, Y, Z and Hadamard gate) and Controlled-NOT (CNOT) gate with truth tables and matrix representations."
          ]
        },
        {
          code: "BPOPS103",
          title: "Principles of Programming Using C",
          category: "ESC (Core Programming)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to C and Input/Output",
              topics: [
                "Introduction to computers, input and output devices, designing efficient programs using algorithms, flowcharts and pseudocode",
                "Structure of a C program, Files used in a C program, Compilers, Compiling and executing C programs",
                "C Tokens, keywords, identifiers, constants, variables, data types",
                "Input/output statements in C: scanf(), printf(), formatting specifiers"
              ]
            },
            {
              number: 2,
              title: "Operators, Decision Control and Looping Statements",
              topics: [
                "Operators in C: Arithmetic, Relational, Logical, Bitwise, Assignment, Conditional, Comma, sizeof, Type conversion and typecasting",
                "Decision control statements: if, if-else, nested if, else-if ladder, switch-case",
                "Iterative statements: while loop, do-while loop, for loop, nested loops",
                "Jump statements: break, continue, goto"
              ]
            },
            {
              number: 3,
              title: "Functions and Arrays",
              topics: [
                "Need for functions, Function declaration/prototype, definition and call",
                "Scope of variables (block, function, program, file), Storage classes (auto, register, static, extern)",
                "Pass by value and pass by reference, Recursion",
                "Arrays: 1D arrays declaration, initialization, accessing, operations (searching: Linear, Binary; sorting: Bubble sort), 2D arrays and matrix operations"
              ]
            },
            {
              number: 4,
              title: "Strings and Pointers",
              topics: [
                "Strings: Declaration, reading and writing strings (gets, puts, fgets, scanf, printf)",
                "String taxonomy and string manipulation functions (strlen, strcpy, strcat, strcmp) with and without string.h",
                "Array of strings",
                "Pointers: Declaring pointer variables, pointer expressions and pointer arithmetic, Null pointers, Generic (void) pointers, Passing arguments to functions using pointers"
              ]
            },
            {
              number: 5,
              title: "Structures, Unions and Files",
              topics: [
                "Structures: Declaration, typedef, initialization, accessing members, nested structures, array of structures, structures and functions",
                "Unions: Declaring a union, accessing union members, Unions vs Structures, Enumerated data types",
                "Files: Introduction to files, using files in C, read and write data from/to files (fopen, fclose, fgetc, fputc, fgets, fputs, fscanf, fprintf), Detecting End-of-File (EOF)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the structure of a C program with an example. Differentiate between type conversion and typecasting.",
            "Write a C program to implement Binary Search and Matrix Multiplication of two 2D matrices with validation.",
            "Compare Structures and Unions in C with memory layout diagrams. Write a C program to maintain student records using an array of structures."
          ]
        },
        {
          code: "BESCK104A",
          title: "Introduction to Civil / Electrical / Electronics / Mechanical Engineering (ESC-I)",
          category: "ESC (Engineering Science Course)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Power Generation, Semiconductor Diodes & Applications",
              topics: [
                "Block diagrams of Hydro, Thermal, Nuclear and Solar power generation",
                "P-N junction diode characteristics, Half-wave, Full-wave center-tapped and Bridge rectifiers",
                "Capacitor filter, Zener diode as voltage regulator"
              ]
            },
            {
              number: 2,
              title: "BJT, Op-Amps and Digital Electronics",
              topics: [
                "Bipolar Junction Transistor (BJT) configurations, BJT as an amplifier and switch",
                "Operational Amplifier (Op-Amp): Ideal characteristics, Inverting, Non-inverting, Summer, Integrator, Differentiator",
                "Number systems, Boolean Algebra, De-Morgan's theorems, Logic gates, Half Adder and Full Adder"
              ]
            },
            {
              number: 3,
              title: "Embedded Systems and Sensors",
              topics: [
                "Definition of Embedded systems, Microcontroller vs Microprocessor, Block diagram of embedded systems",
                "Sensors and Transducers, Actuators, LED, 7-Segment Display"
              ]
            },
            {
              number: 4,
              title: "Communication Systems and Modulation",
              topics: [
                "Block diagram of modern communication system",
                "Need for modulation, Types of modulation (AM, FM, PM), Radio wave propagation, Cellular wireless communication"
              ]
            },
            {
              number: 5,
              title: "Domestic Wiring, Safety and Tariff",
              topics: [
                "Single-phase AC circuits, Three-phase systems",
                "Two-way and three-way control of lamps, Fuse, MCB, ELCB, Earthing (Pipe and Plate), Two-part electricity tariff"
              ]
            }
          ],
          sampleQuestions: [
            "With a neat circuit diagram and waveforms, explain the working of a Full-Wave Bridge Rectifier.",
            "State and prove De-Morgan's theorems. Realize a Full Adder using basic logic gates.",
            "Differentiate between a Microprocessor and a Microcontroller in embedded systems."
          ]
        },
        {
          code: "BETCK105H",
          title: "Introduction to Internet of Things (IoT) / Emerging Technology Course (ETC-I)",
          category: "ETC (Emerging Technology)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Basics of Networking and Emergence of IoT",
              topics: [
                "Network Types, Layered Network Models (OSI and TCP/IP), Addressing (IPv4/IPv6)",
                "Evolution of IoT, Enabling IoT and the Complex Interdependence of Technologies, IoT Networking Components"
              ]
            },
            {
              number: 2,
              title: "IoT Sensing and Actuation",
              topics: [
                "Sensors: Definition, Sensor Characteristics, Sensorial Deviations, Sensing Types (Scalar, Multimedia, Hybrid, Virtual)",
                "Actuators: Definition, Actuator Types (Hydraulic, Pneumatic, Electrical, Thermal/Magnetic, Mechanical), Actuator Characteristics"
              ]
            },
            {
              number: 3,
              title: "IoT Processing Topologies and Types",
              topics: [
                "Data Format (Structured and Unstructured), Importance of Processing in IoT",
                "Processing Topologies: On-site, Off-site (Remote, Collaborative)",
                "IoT Device Design and Selection Considerations, Processing Offloading (Cloud, Fog, Edge)"
              ]
            },
            {
              number: 4,
              title: "IoT Connectivity Technologies and Communication Protocols",
              topics: [
                "Infrastructure Protocols (IPv6, 6LoWPAN, RPL), Discovery Protocols (mDNS, UPnP)",
                "Data Protocols: MQTT, CoAP, AMQP, XMPP, REST, WebSocket",
                "Connectivity Technologies: IEEE 802.15.4, Zigbee, BLE, LoRaWAN, NB-IoT"
              ]
            },
            {
              number: 5,
              title: "IoT Case Studies and Cloud Computing",
              topics: [
                "Virtualization, Cloud Models (IaaS, PaaS, SaaS), Service-Level Agreements (SLAs) in IoT",
                "Agricultural IoT, Vehicular IoT, Healthcare IoT, Smart Cities and Smart Homes"
              ]
            }
          ],
          sampleQuestions: [
            "Compare MQTT and CoAP application layer protocols in IoT with architecture diagrams.",
            "Explain on-site vs off-site processing topologies and processing offloading in Edge, Fog, and Cloud.",
            "Discuss different types of sensors and actuators used in Smart Agriculture and Healthcare IoT systems."
          ]
        },
        {
          code: "BPLCK105B",
          title: "Introduction to Python Programming (PLC-I)",
          category: "PLC (Programming Language Course)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Python Basics, Flow Control and Functions",
              topics: [
                "Entering expressions into the interactive shell, Integer, Floating-Point, and String data types, String concatenation and replication, Variables",
                "Boolean values, Comparison operators, Boolean operators, Flow control statements (if, elif, else, while, for, break, continue), range() function",
                "def statements with parameters, Return values and return statements, The None value, Local and Global scope, Exception handling (try and except)"
              ]
            },
            {
              number: 2,
              title: "Lists, Dictionaries and Structuring Data",
              topics: [
                "The List Data Type, Working with Lists, Augmented Assignment Operators, Methods (index, append, insert, remove, sort)",
                "Sequence Data Types, Mutable and Immutable Data Types, The Tuple Data Type, References",
                "The Dictionary Data Type, keys(), values(), items(), get(), setdefault(), Pretty Printing"
              ]
            },
            {
              number: 3,
              title: "Manipulating Strings, Reading and Writing Files",
              topics: [
                "Working with Strings: Escape characters, Raw strings, Multiline strings, Indexing and slicing strings",
                "Useful string methods (upper, lower, isX, startswith, endswith, join, split, rjust, ljust, center, strip)",
                "Files and file paths, The os.path module, The file reading/writing process (open, read, readlines, write), Saving variables with the shelve module, shutil and zipfile modules"
              ]
            },
            {
              number: 4,
              title: "Organizing Files, Debugging and Object-Oriented Concepts",
              topics: [
                "Walking a Directory Tree (os.walk), Raising Exceptions, Getting the Traceback as a String, Assertions, Logging (logging module)",
                "Classes and objects: Programmer-defined types, Attributes, Rectangles, Instances as return values, Objects are mutable, Copying (copy and deepcopy)"
              ]
            },
            {
              number: 5,
              title: "Classes, Functions, Methods and Inheritance",
              topics: [
                "Classes and functions: Pure functions, Modifiers, Prototyping versus planning",
                "Classes and methods: Object-oriented features, __init__ method, __str__ method, Operator overloading, Type-based dispatch, Polymorphism",
                "Inheritance: Card objects, Class attributes, Comparing cards, Decks, Add, remove, shuffle and sort, Inheritance and class diagrams"
              ]
            }
          ],
          sampleQuestions: [
            "Explain local and global scope in Python functions with examples. How is exception handling performed using try-except?",
            "Differentiate between Lists, Tuples, and Dictionaries in Python. Write a Python program to count character frequency in a string using setdefault().",
            "Explain __init__(), __str__(), and operator overloading in Python classes with a Time or Point class program."
          ]
        }
      ]
    },
    {
      semester: 2,
      title: "Semester 2 (CSE Stream — Chemistry Cycle)",
      credits: 20,
      subjects: [
        {
          code: "BMATS201",
          title: "Mathematics-II for CSE Stream",
          category: "ASC (Vector Calculus, Laplace & Numerical Methods)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Integral Calculus & Vector Calculus",
              topics: [
                "Double and Triple integrals, Evaluation of double integrals by change of order of integration and change of variables",
                "Beta and Gamma functions and their relation",
                "Vector Differentiation: Scalar and vector fields, Gradient, directional derivative, divergence and curl, solenoidal and irrotational vector fields",
                "Vector Integration: Line integrals, Green's theorem, Stokes' theorem, Gauss divergence theorem (without proofs)"
              ]
            },
            {
              number: 2,
              title: "Vector Spaces and Linear Transformations",
              topics: [
                "Vector spaces, Subspaces, Linear combination, Linear span, Linear dependence and independence",
                "Basis and Dimension, Coordinate vector",
                "Linear transformations, Kernel (Null space) and Range, Rank-Nullity theorem, Matrix of a linear transformation, Inner product spaces and Gram-Schmidt orthogonalization process"
              ]
            },
            {
              number: 3,
              title: "Laplace Transform",
              topics: [
                "Definition and Laplace transforms of elementary functions",
                "Laplace transforms of Periodic functions and Unit-step (Heaviside) function",
                "Inverse Laplace Transform, Convolution theorem",
                "Solution of initial value problems (linear differential equations) using Laplace transforms"
              ]
            },
            {
              number: 4,
              title: "Numerical Methods - 1",
              topics: [
                "Solution of algebraic and transcendental equations: Regula-Falsi and Newton-Raphson methods",
                "Finite differences, Interpolation using Newton's forward and backward difference formulae",
                "Newton's divided difference formula and Lagrange's interpolation formula",
                "Numerical integration: Simpson's 1/3rd rule, Simpson's 3/8th rule, Weddle's rule"
              ]
            },
            {
              number: 5,
              title: "Numerical Methods - 2",
              topics: [
                "Numerical solution of Ordinary Differential Equations of first order and first degree",
                "Taylor's series method and Modified Euler's method",
                "Runge-Kutta 4th order method",
                "Milne's predictor-corrector method"
              ]
            }
          ],
          sampleQuestions: [
            "Find the directional derivative of φ = x²yz + 4xz² at (1, -2, -1) in the direction of 2i - j - 2k. Show when a vector field is solenoidal and irrotational.",
            "Explain Gram-Schmidt orthogonalization process and construct an orthonormal basis for R³.",
            "State and apply Convolution theorem to find the inverse Laplace transform. Solve y'' + 4y' + 3y = e^(-t) using Laplace transform."
          ]
        },
        {
          code: "BCHES202",
          title: "Applied Chemistry for CSE Stream",
          category: "ASC (Integrated Chemistry + Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Sensors and Energy Systems",
              topics: [
                "Sensors: Principle, classifications, electrochemical, optical, thermal, conductometric and potentiometric sensors, Electrochemical gas sensors for SOx and NOx, Disposable sensors",
                "Energy Systems: Batteries — classification, Li-ion battery (construction, working, applications), Sodium-ion battery, Quantum Dot Sensitized Solar Cells (QDSSC)"
              ]
            },
            {
              number: 2,
              title: "Materials for Memory and Display Systems",
              topics: [
                "Memory Materials: Introduction, concepts of electronic memory, classification of electronic memory materials (organic, polymeric, organic-inorganic hybrid)",
                "Display Systems: Photoactive and electroactive materials, Liquid Crystals (LCs) - classification, properties and application in LCDs, OLED, QLED"
              ]
            },
            {
              number: 3,
              title: "Corrosion and Electrode System",
              topics: [
                "Corrosion Chemistry: Electrochemical theory of corrosion, Types of corrosion (differential metal, differential aeration, pitting, waterline), Corrosion control (galvanization, anodization, sacrificial anode)",
                "Corrosion Penetration Rate (CPR) numericals",
                "Electrode System: Reference electrodes (Calomel, Ag-AgCl), Ion-selective electrode (Glass electrode), determination of pH, Concentration cells"
              ]
            },
            {
              number: 4,
              title: "Polymers and Green Fuels",
              topics: [
                "Polymers: Molecular weight (Number average and Weight average) numericals, Conducting polymers (polyacetylene synthesis and mechanism), Biodegradable polymers (PLA)",
                "Green Fuels: Photovoltaic cells (construction and working), Green hydrogen: Generation by electrolysis of water (Alkaline and PEM electrolysis), Proton Exchange Membrane (PEM) fuel cell"
              ]
            },
            {
              number: 5,
              title: "E-Waste Management",
              topics: [
                "Introduction, sources and composition of e-waste, Effects of e-waste on environment and human health",
                "Methods of disposal, Advantages of recycling, Extraction of copper and gold from e-waste (hydrometallurgical and pyrometallurgical methods)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the construction, working, and applications of Lithium-ion battery and Sodium-ion battery.",
            "Explain the electrochemical theory of rusting of iron with anodic and cathodic reactions. Solve CPR (Corrosion Penetration Rate) numerical problems.",
            "Describe the hydrometallurgical extraction of Gold from E-waste."
          ]
        },
        {
          code: "BCEDK203",
          title: "Computer-Aided Engineering Drawing (CAED)",
          category: "ESC (Engineering Graphics & CAD)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Orthographic Projections of Points, Lines and Planes",
              topics: [
                "Introduction to BIS conventions, First angle projection, Quadrants",
                "Projections of points in all four quadrants, Projections of straight lines inclined to both reference planes (HP and VP)",
                "Projections of plane surfaces (triangle, square, rectangle, pentagon, hexagon, circle) inclined to both planes"
              ]
            },
            {
              number: 2,
              title: "Projections of Solids",
              topics: [
                "Projections of right regular prisms, pyramids, cylinder, cone, and tetrahedron resting on HP in different positions",
                "Axis inclined to both HP and VP"
              ]
            },
            {
              number: 3,
              title: "Isometric Projections",
              topics: [
                "Isometric scale, Isometric projection vs Isometric view",
                "Isometric projection of simple solids and combination of two solids (frustum, sphere, hemisphere on prism/slab)"
              ]
            },
            {
              number: 4,
              title: "Development of Lateral Surfaces of Solids",
              topics: [
                "Development of lateral surfaces of right regular prisms, cylinders, pyramids, cones and their frustums",
                "Sectioned solids and transition pieces (funnel, tray)"
              ]
            },
            {
              number: 5,
              title: "Multidisciplinary Applications & Practice",
              topics: [
                "Freehand sketching of orthographic views from pictorial views",
                "Drawing basic circuit/wiring/PCB layout diagrams and building plan layouts"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the procedure to draw the projections of a hexagonal pyramid resting on HP on one of its base corners with axis inclined to both HP and VP.",
            "Differentiate between Isometric Projection and Isometric View. How is the isometric scale constructed?",
            "Explain parallel line method and radial line method for development of lateral surfaces of solids."
          ]
        },
        {
          code: "BPLCK205B",
          title: "Introduction to Java / C++ / Web Programming (PLC-II)",
          category: "PLC (Programming Language Course)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "HTML5 & CSS3 Fundamentals",
              topics: [
                "Internet and World Wide Web, HTTP request/response, HTML5 document structure, Text formatting, Lists, Tables, Forms and semantic tags",
                "CSS3: Selectors, Box Model, Flexbox, Grid layout, Media queries"
              ]
            },
            {
              number: 2,
              title: "JavaScript & DOM Manipulation",
              topics: [
                "JavaScript variables, data types, control flow, functions, arrays and objects",
                "Document Object Model (DOM) tree, event listeners, form validation"
              ]
            },
            {
              number: 3,
              title: "Object-Oriented Programming Concepts (C++ / Java)",
              topics: [
                "Encapsulation, Abstraction, Inheritance, Polymorphism",
                "Classes, Objects, Constructors, Destructors, Access specifiers, Method Overloading and Overriding"
              ]
            },
            {
              number: 4,
              title: "Exception Handling & Interfaces/Templates",
              topics: [
                "Try, catch, throw, finally blocks, user-defined exceptions",
                "Interfaces, Packages, Templates and Generic Programming"
              ]
            },
            {
              number: 5,
              title: "Multithreading & I/O Streams",
              topics: [
                "Thread life cycle, synchronization, File I/O streams and collections"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the CSS Box Model with a diagram. Write HTML5 and JavaScript code to validate a student registration form.",
            "Differentiate between Method Overloading (Compile-time polymorphism) and Method Overriding (Run-time polymorphism) with code examples.",
            "Explain the thread life cycle and exception handling hierarchy."
          ]
        },
        {
          code: "BICOK207",
          title: "Indian Constitution, Professional Ethics & Cyber Law (HSMC)",
          category: "HSMC (Mandatory Audit/Credit Course)",
          credits: 1,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Preamble, Fundamental Rights and Duties",
              topics: [
                "Framing of Indian Constitution, Preamble, Salient features",
                "Fundamental Rights (Articles 12-35), Writ Jurisdiction, Fundamental Duties (Article 51A), Directive Principles of State Policy (DPSP)"
              ]
            },
            {
              number: 2,
              title: "Union and State Executive, Legislature and Judiciary",
              topics: [
                "President, Prime Minister, Council of Ministers, Parliament (Lok Sabha and Rajya Sabha)",
                "Supreme Court and High Courts, Judicial Review, Governor, Chief Minister, State Legislature"
              ]
            },
            {
              number: 3,
              title: "Election Commission, Emergency Provisions & Amendments",
              topics: [
                "Election Commission of India, Amendment Procedure (Article 368), Important Constitutional Amendments (42nd, 44th, 73rd, 74th, 86th)",
                "Emergency Provisions: National (Art 352), State/President's Rule (Art 356), Financial (Art 360)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the six Fundamental Rights guaranteed under Part III of the Indian Constitution and the five types of Writs.",
            "Explain the three types of Emergencies under the Indian Constitution.",
            "Discuss the powers and functions of the President of India and the Election Commission."
          ]
        }
      ]
    },
    {
      semester: 3,
      title: "Semester 3 (Core Computer Science Foundation)",
      credits: 21,
      subjects: [
        {
          code: "BCS301",
          title: "Mathematics for Computer Science",
          category: "PCC (Probability, Statistics & Stochastic Processes)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Probability Distributions",
              topics: [
                "Review of basic probability, Random variables (discrete and continuous), Probability Mass Function (PMF), Probability Density Function (PDF), Cumulative Distribution Function (CDF)",
                "Mean, Variance, Moment Generating Function (MGF)",
                "Discrete distributions: Binomial, Poisson, Geometric distributions",
                "Continuous distributions: Exponential, Normal (Gaussian) distributions"
              ]
            },
            {
              number: 2,
              title: "Joint Probability Distribution and Markov Chains",
              topics: [
                "Joint probability distribution for two discrete random variables, Marginal distributions, Expectation, Covariance, Correlation coefficient",
                "Stochastic processes, classification of stochastic processes",
                "Markov Chains: Probability vectors, Stochastic matrices, Regular stochastic matrices, Transition Probability Matrix (TPM), Stationary distribution / Fixed probability vector, Absorbing states"
              ]
            },
            {
              number: 3,
              title: "Statistical Inference 1 (Sampling & Hypothesis Testing)",
              topics: [
                "Sampling distributions, Standard error, Central Limit Theorem",
                "Testing of hypotheses: Null and alternative hypotheses, Type-I and Type-II errors, Level of significance, One-tailed and Two-tailed tests",
                "Tests of significance for large samples (Z-test): Single proportion, Difference of two proportions, Single mean, Difference of two means, Confidence intervals"
              ]
            },
            {
              number: 4,
              title: "Statistical Inference 2 (Small Samples & ANOVA)",
              topics: [
                "Student's t-distribution: Single mean, Paired t-test, Difference of two means",
                "Snedecor's F-distribution: Test for equality of two population variances",
                "Chi-square distribution: Chi-square test for goodness of fit, Test for independence of attributes (contingency tables)",
                "Analysis of Variance (ANOVA): One-way and Two-way classification"
              ]
            },
            {
              number: 5,
              title: "Design of Experiments (DoE)",
              topics: [
                "Principles of Experimental Design: Randomization, Replication, Local Control",
                "Completely Randomized Design (CRD)",
                "Randomized Block Design (RBD)",
                "Latin Square Design (LSD)"
              ]
            }
          ],
          sampleQuestions: [
            "Derive the mean and variance of Poisson Distribution and Normal Distribution.",
            "Define a Markov Chain and Regular Stochastic Matrix. Find the unique fixed probability vector of a given 3x3 transition matrix.",
            "Explain Type-I and Type-II errors in hypothesis testing. Apply Chi-Square test for goodness of fit and independence of attributes."
          ]
        },
        {
          code: "BCS302",
          title: "Digital Design and Computer Organization (DDCO)",
          category: "IPCC (Integrated Theory + Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Digital Design",
              topics: [
                "Binary logic, Basic theorems and properties of Boolean Algebra, Boolean functions",
                "Canonical and Standard forms (SOP, POS, Minterms, Maxterms)",
                "Karnaugh Map (K-Map) simplification: 3-variable, 4-variable K-Maps, Don't care conditions",
                "NAND and NOR implementation, Verilog HDL introduction (Gate-level modeling)"
              ]
            },
            {
              number: 2,
              title: "Combinational and Sequential Logic",
              topics: [
                "Combinational Circuits: Adders (Half, Full, Binary Parallel Adder, Carry Lookahead Adder), Subtractors, Decoders, Encoders, Priority Encoder, Multiplexers (MUX), Demultiplexers",
                "Sequential Circuits: Latches (SR, D), Flip-Flops (SR, JK, D, T), Characteristic tables and equations, Edge-triggered flip-flops, Registers, Shift Registers, Counters (Ripple and Synchronous), Verilog Dataflow and Behavioral modeling"
              ]
            },
            {
              number: 3,
              title: "Basic Structure of Computers & Machine Instructions",
              topics: [
                "Functional units, Basic operational concepts, Bus structures, Performance – Processor clock, Basic performance equation, Clock rate, Performance measurement",
                "Memory locations and addresses, Byte addressability, Big-endian and Little-endian assignments",
                "Memory operations, Instructions and instruction sequencing, Addressing modes (Immediate, Register, Direct/Absolute, Indirect, Index, Base with index, Relative, Auto-increment/decrement), Assembly language, Basic I/O, Stacks and Subroutines"
              ]
            },
            {
              number: 4,
              title: "Input/Output Organization",
              topics: [
                "Accessing I/O devices, Programmed I/O",
                "Interrupts: Interrupt hardware, Enabling and disabling interrupts, Handling multiple devices (Polling, Vectored interrupts, Interrupt nesting, Daisy chaining), Controlling device requests",
                "Direct Memory Access (DMA): Bus arbitration (Centralized and Distributed)",
                "Buses: Synchronous and Asynchronous bus transfers, Interface circuits"
              ]
            },
            {
              number: 5,
              title: "Basic Processing Unit & Memory System",
              topics: [
                "Some Fundamental Concepts: Single-bus organization of datapath inside a processor, Register transfers, Performing an arithmetic or logic operation, Fetching a word from memory, Storing a word in memory",
                "Execution of a complete instruction, Hardwired control vs Microprogrammed control",
                "Cache Memories: Mapping functions (Direct mapping, Associative mapping, Set-associative mapping), Replacement algorithms, Virtual Memory"
              ]
            }
          ],
          sampleQuestions: [
            "Simplify the Boolean function F(A,B,C,D) = Σm(0,1,2,4,5,6,8,9,12,13,14) using 4-variable K-Map and realize using NAND gates only. Write its Verilog code.",
            "Explain all Addressing Modes of a processor with clear examples and effective address calculations.",
            "Explain Cache Memory mapping techniques (Direct, Fully Associative, Set-Associative) with block diagrams and tag/index/offset field calculations."
          ]
        },
        {
          code: "BCS303",
          title: "Operating Systems",
          category: "IPCC (Integrated Theory + Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Operating Systems & System Structures",
              topics: [
                "What operating systems do, Computer-System organization and architecture (Multiprocessor and Clustered systems)",
                "Operating-System structure (Multiprogramming, Time-sharing/Multitasking), Dual-mode operation (User mode and Kernel mode), Timer",
                "Process Management, Memory Management, Storage Management, Protection and Security",
                "Operating-System Services, User and OS Interface, System Calls, Types of System Calls, System Programs, OS Structure (Simple, Layered, Microkernels, Modules, Hybrid), Virtual Machines"
              ]
            },
            {
              number: 2,
              title: "Process Management, Threads and CPU Scheduling",
              topics: [
                "Process Concept: Process state diagram, Process Control Block (PCB), Process Scheduling (Scheduling queues, Schedulers, Context switch)",
                "Operations on Processes (Process creation using fork()/exec(), Process termination), Interprocess Communication (IPC): Shared-Memory Systems and Message-Passing Systems",
                "Multithreaded Programming: Overview, Benefits, Multithreading Models (Many-to-One, One-to-One, Many-to-Many), Thread Libraries",
                "CPU Scheduling: Basic concepts, Scheduling criteria, Scheduling algorithms (FCFS, SJF, SRTF, Priority, Round Robin, Multilevel Queue, Multilevel Feedback Queue)"
              ]
            },
            {
              number: 3,
              title: "Process Synchronization and Deadlocks",
              topics: [
                "Process Synchronization: The Critical-Section Problem (Mutual Exclusion, Progress, Bounded Waiting), Peterson's Solution, Synchronization Hardware (TestAndSet, CompareAndSwap), Mutex Locks, Semaphores (Usage, Implementation, Deadlock and Starvation)",
                "Classic Problems of Synchronization: Bounded-Buffer Problem, Readers-Writers Problem, Dining-Philosophers Problem, Monitors",
                "Deadlocks: System Model, Deadlock Characterization (4 necessary conditions, Resource-Allocation Graph), Methods for handling deadlocks, Deadlock Prevention, Deadlock Avoidance (Safe state, Banker's Algorithm), Deadlock Detection and Recovery"
              ]
            },
            {
              number: 4,
              title: "Memory Management and Virtual Memory",
              topics: [
                "Main Memory: Background, Address binding, Logical vs Physical address space, Dynamic loading and linking, Swapping",
                "Contiguous Memory Allocation (First-fit, Best-fit, Worst-fit), Fragmentation (Internal and External)",
                "Segmentation, Paging (Basic method, Hardware support with TLB, Protection, Shared pages), Structure of the Page Table (Hierarchical, Hashed, Inverted)",
                "Virtual Memory: Demand Paging, Copy-on-Write, Page Replacement Algorithms (FIFO, Belady's Anomaly, Optimal, LRU, Second-Chance), Allocation of Frames, Thrashing (Working-Set Model, Page-Fault Frequency)"
              ]
            },
            {
              number: 5,
              title: "File System and Secondary Storage Structure",
              topics: [
                "File-System Interface: File concept, Access methods (Sequential, Direct, Index), Directory and Disk structure (Single-level, Two-level, Tree-structured, Acyclic-graph)",
                "File-System Implementation: File-system structure, Directory implementation, Allocation methods (Contiguous, Linked, FAT, Indexed), Free-space management (Bit vector, Linked list, Grouping, Counting)",
                "Mass-Storage Structure: Disk structure, Disk attachment, Disk Scheduling Algorithms (FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK), Disk Management, Swap-Space Management, RAID structure"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the Process State Transition Diagram and the contents of a Process Control Block (PCB).",
            "Explain the Banker's Algorithm for Deadlock Avoidance. Solve a 5-process, 3-resource safety and resource-request numerical.",
            "Compare FIFO, Optimal, and LRU Page Replacement Algorithms with a reference string example. What is Thrashing and how does the Working-Set model prevent it?"
          ]
        },
        {
          code: "BCS304",
          title: "Data Structures and Applications",
          category: "PCC (Core Data Structures)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Data Structures, Arrays, Strings and Stacks",
              topics: [
                "Data Structures: Classification (Primitive/Non-primitive, Linear/Non-linear), Operations, Review of Pointers and Dynamic Memory Allocation (malloc, calloc, realloc, free)",
                "Arrays and Structures: Polynomial representation and addition, Sparse Matrices (representation, fast transpose)",
                "Strings: Pattern matching algorithms (Naive/Simple and Knuth-Morris-Pratt KMP algorithm)",
                "Stacks: Definition, Stack operations (push, pop) using static and dynamic arrays, Applications: Infix to Postfix conversion, Evaluation of Postfix expression, Recursion (Tower of Hanoi, Ackerman function)"
              ]
            },
            {
              number: 2,
              title: "Queues and Singly Linked Lists",
              topics: [
                "Queues: Linear Queue representation and operations, Circular Queue, Double Ended Queue (Deque), Priority Queue, Multiple Stacks and Queues",
                "Linked Lists: Dynamic memory representation, Singly Linked List (SLL) operations (insertion, deletion, traversal, search, concatenation, inversion)",
                "Linked Stacks and Linked Queues, Polynomial representation and addition using Singly Circular Linked List with header node"
              ]
            },
            {
              number: 3,
              title: "Doubly Linked Lists and Trees",
              topics: [
                "Doubly Linked List (DLL): Node structure, Insertion, Deletion, Circular DLL with header node, Sparse matrix representation using linked lists",
                "Trees: Terminology (Root, Degree, Leaf, Level, Height/Depth), Binary Trees: Properties, Array and Linked representations",
                "Binary Tree Traversals: Inorder, Preorder, Postorder (recursive and iterative), Level-order traversal, Threaded Binary Trees"
              ]
            },
            {
              number: 4,
              title: "Binary Search Trees, Selection Trees, Forests & Graphs",
              topics: [
                "Binary Search Trees (BST): Definition, Searching, Insertion, Deletion in BST",
                "Selection Trees (Winner and Loser trees), Forests: Transforming a forest into a binary tree, Disjoint Set representation and Union-Find operations",
                "Graphs: Terminology, Representations (Adjacency Matrix, Adjacency List, Adjacency Multilist), Graph Traversals: Breadth-First Search (BFS) and Depth-First Search (DFS), Connected components, Spanning trees"
              ]
            },
            {
              number: 5,
              title: "Hashing, Priority Queues and Efficient Binary Search Trees",
              topics: [
                "Hashing: Hash Table organizations, Hashing Functions (Division, Mid-square, Folding, Digit Analysis), Static and Dynamic Hashing",
                "Collision Resolution: Open Addressing (Linear Probing, Quadratic Probing, Double Hashing) and Chaining",
                "Priority Queues: Single and Double-ended Priority Queues, Leftist Trees",
                "Optimal Binary Search Trees (OBST), AVL Trees (Rotations: LL, RR, LR, RL), Red-Black Trees, Splay Trees"
              ]
            }
          ],
          sampleQuestions: [
            "Write a C function to convert an Infix expression to a Postfix expression using a Stack. Trace it for A + (B * C - (D / E ^ F) * G) * H.",
            "Write C functions for insertion and deletion of a node in a Doubly Linked List (DLL) and a Binary Search Tree (BST).",
            "Explain Hashing functions and collision resolution techniques (Linear probing, Quadratic probing, Chaining) with examples. Also explain AVL tree rotations (LL, RR, LR, RL)."
          ]
        },
        {
          code: "BCS306A",
          title: "Object Oriented Programming with Java",
          category: "ESC (Java Programming)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "An Overview of Java, Data Types, Variables, Arrays and Operators",
              topics: [
                "Object-Oriented Programming: Two paradigms, Abstraction, The Three OOP Principles (Encapsulation, Inheritance, Polymorphism)",
                "Java Buzzwords, Bytecode and JVM, Data Types, Variables, Type Conversion and Casting, Automatic Type Promotion, 1D and Multidimensional Arrays",
                "Operators (Arithmetic, Bitwise, Relational, Boolean Logical, Ternary), Control Statements (if-else, switch, while, do-while, for, for-each, break, continue)"
              ]
            },
            {
              number: 2,
              title: "Introducing Classes and A Closer Look at Methods and Classes",
              topics: [
                "Class fundamentals, Declaring objects, Assigning object reference variables, Introducing Methods, Constructors, The 'this' keyword, Garbage Collection",
                "Overloading Methods and Constructors, Using Objects as Parameters, Argument Passing (Call-by-value vs Call-by-reference), Returning Objects, Recursion",
                "Access Control (public, private, protected, default), Understanding static and final, Nested and Inner Classes, Varargs"
              ]
            },
            {
              number: 3,
              title: "Inheritance, Interfaces and Packages",
              topics: [
                "Inheritance basics, Member access and inheritance, Using super (to call superclass constructors and access hidden members), Creating a multilevel hierarchy, When constructors are executed",
                "Method Overriding, Dynamic Method Dispatch, Using Abstract Classes, Using final with Inheritance, The Object class",
                "Packages: Defining a Package, CLASSPATH, Access Protection, Importing Packages; Interfaces: Defining and Implementing Interfaces, Nested Interfaces, Variables in Interfaces, Default and Static Interface Methods"
              ]
            },
            {
              number: 4,
              title: "Exception Handling",
              topics: [
                "Exception-Handling Fundamentals, Exception Types (Throwable, Exception, Error, RuntimeException)",
                "Uncaught Exceptions, Using try and catch, Multiple catch clauses, Nested try statements",
                "throw, throws, finally, Java's Built-in Exceptions (Checked vs Unchecked), Creating your own Exception subclasses, Chained Exceptions"
              ]
            },
            {
              number: 5,
              title: "Multithreaded Programming, Enumerations, Autoboxing and Type Wrappers",
              topics: [
                "The Java Thread Model, Thread priorities, Synchronization, Messaging, The Thread Class and the Runnable Interface,The Main Thread",
                "Creating a Thread (Implementing Runnable, Extending Thread), Creating Multiple Threads, Using isAlive() and join(), Thread Priorities",
                "Synchronization (Using Synchronized Methods, The synchronized Statement), Interthread Communication (wait(), notify(), notifyAll())",
                "Enumerations (enum, values(), valueOf(), Java Enumerations are Class types), Type Wrappers and Autoboxing/Unboxing"
              ]
            }
          ],
          sampleQuestions: [
            "Explain Dynamic Method Dispatch (Run-time Polymorphism) and Abstract Classes in Java with a complete program.",
            "How do Interfaces support multiple inheritance in Java? Explain default and static methods in interfaces.",
            "Explain Producer-Consumer inter-thread communication in Java using wait() and notify() with a complete multithreaded Java program."
          ]
        }
      ]
    },
    {
      semester: 4,
      title: "Semester 4 (Algorithms, Microcontrollers, DBMS & Theory)",
      credits: 19,
      subjects: [
        {
          code: "BCS401",
          title: "Analysis & Design of Algorithms (ADA)",
          category: "PCC (Core Algorithms)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction & Asymptotic Notations",
              topics: [
                "What is an Algorithm? Fundamentals of Algorithmic Problem Solving, Important Problem Types (Sorting, Searching, String processing, Graph, Combinatorial, Geometric)",
                "Analysis Framework: Measuring an Input's Size, Units for Measuring Running Time, Orders of Growth, Worst-Case, Best-Case, and Average-Case Efficiencies",
                "Asymptotic Notations and Basic Efficiency Classes: Big-Oh (O), Big-Omega (Ω), Big-Theta (Θ), Useful property involving the asymptotic notations, Using Limits for Comparing Orders of Growth",
                "Mathematical Analysis of Non-recursive and Recursive Algorithms (Tower of Hanoi, Factorial, Fibonacci)"
              ]
            },
            {
              number: 2,
              title: "Brute Force, Exhaustive Search and Decrease-and-Conquer",
              topics: [
                "Brute Force: Selection Sort, Bubble Sort, Sequential Search, Brute-Force String Matching",
                "Exhaustive Search: Traveling Salesman Problem (TSP), Knapsack Problem, Depth-First Search (DFS) and Breadth-First Search (BFS)",
                "Decrease-and-Conquer: Insertion Sort, Topological Sorting (DFS-based and Source-removal algorithms)",
                "Divide-and-Conquer: Master Theorem, Merge Sort, Quick Sort, Binary Tree Traversals, Multiplication of Large Integers and Strassen's Matrix Multiplication"
              ]
            },
            {
              number: 3,
              title: "Transform-and-Conquer & Space-Time Tradeoffs",
              topics: [
                "Transform-and-Conquer: Presorting, Balanced Search Trees (AVL Trees, 2-3 Trees), Heaps and Heapsort (Bottom-up heap construction, Heap deletion)",
                "Space and Time Trade-Offs: Sorting by Counting (Comparison Counting Sort, Distribution Counting Sort)",
                "Input Enhancement in String Matching: Horspool's Algorithm and Boyer-Moore Algorithm"
              ]
            },
            {
              number: 4,
              title: "Dynamic Programming and The Greedy Technique",
              topics: [
                "Dynamic Programming: Three basic examples, The Knapsack Problem and Memory Functions, Optimal Binary Search Trees",
                "Warshall's Algorithm (Transitive Closure) and Floyd's Algorithm (All-Pairs Shortest Paths)",
                "The Greedy Technique: Prim's Algorithm and Kruskal's Algorithm (Minimum Spanning Tree), Dijkstra's Algorithm (Single-Source Shortest Paths), Huffman Trees and Codes"
              ]
            },
            {
              number: 5,
              title: "Limitations of Algorithm Power & Coping with Limitations",
              topics: [
                "Lower-Bound Arguments, Decision Trees (for sorting and searching)",
                "P, NP, and NP-Complete Problems: Definitions of P, NP, NP-Hard, and NP-Complete problems",
                "Backtracking: N-Queens Problem, Hamiltonian Circuit Problem, Subset-Sum Problem",
                "Branch-and-Bound: Assignment Problem, Knapsack Problem, Traveling Salesman Problem (TSP)"
              ]
            }
          ],
          sampleQuestions: [
            "Define Big-Oh (O), Big-Omega (Ω), and Big-Theta (Θ) asymptotic notations with graphical representations. Explain the general plan for analyzing recursive algorithms.",
            "Write the Quick Sort and Merge Sort algorithms and derive their best, average, and worst-case time complexities using Master Theorem.",
            "Solve the All-Pairs Shortest Path problem using Floyd's Algorithm and 0/1 Knapsack problem using Dynamic Programming. Compare Prim's and Kruskal's greedy algorithms."
          ]
        },
        {
          code: "BCS402",
          title: "Microcontrollers",
          category: "IPCC (ARM Architecture & Embedded C/Assembly)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "ARM Embedded Systems & ARM Processor Fundamentals",
              topics: [
                "Microprocessors vs Microcontrollers, ARM Embedded Systems: The RISC Design Philosophy, The ARM Design Philosophy, Embedded System Hardware, Embedded System Software",
                "ARM Processor Fundamentals: Registers (R0-R15), Current Program Status Register (CPSR), Pipeline (3-stage and 5-stage)",
                "Exceptions, Interrupts, and the Vector Table, Core Extensions (Cache, Tightly Coupled Memory, Memory Management, Coprocessors)"
              ]
            },
            {
              number: 2,
              title: "Introduction to the ARM Instruction Set",
              topics: [
                "Data Processing Instructions (Move, Barrel Shifter, Arithmetic, Logical, Comparison, Multiply)",
                "Branch Instructions, Load-Store Instructions (Single-Register Transfer, Single-Register Load-Store Addressing Modes, Multiple-Register Transfer, Stack Operations)",
                "Software Interrupt Instruction (SWI), Program Status Register Instructions (MRS, MSR), Conditional Execution, Loading Constants"
              ]
            },
            {
              number: 3,
              title: "Introduction to the Thumb Instruction Set & Efficient C Programming",
              topics: [
                "Thumb Register Usage, ARM-Thumb Interworking, Other Branch Instructions, Data Processing Instructions, Single-Register and Multiple-Register Load-Store Instructions, Stack Instructions",
                "Efficient C Programming for ARM: Overview of C Compilers and Optimization, Basic C Data Types, C Looping Structures, Register Allocation, Function Calls, Pointer Aliasing"
              ]
            },
            {
              number: 4,
              title: "Exception and Interrupt Handling & Firmware",
              topics: [
                "Exception Handling: ARM Processor Exceptions and Modes, Vector Table, Exception Priorities, Link Register Offsets",
                "Interrupts: Assigning Interrupts, Interrupt Latency, IRQ and FIQ Exceptions, Basic Interrupt Stack Design and Implementation",
                "Non-nested Interrupt Handler, Re-entrant and Prioritized Interrupt Handlers",
                "Firmware and Bootloader: Sandstone, RedBoot"
              ]
            },
            {
              number: 5,
              title: "Caches and Memory Protection/Management Units",
              topics: [
                "The Memory Hierarchy and Cache Memory, Cache Architecture (Basic Architecture of a Cache Memory, Basic Operation of a Cache Controller, Relationship between Cache and Main Memory)",
                "Set-Associative Caches, Cache Policy (Write-through vs Write-back, Cache Allocation Policies, Replacement Policies)",
                "Flushing and Cleaning Cache Memory, Memory Protection Units (MPU) and Memory Management Units (MMU) with Virtual Memory page tables"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the ARM Programmer's Model including general-purpose registers (R0-R15), CPSR bit fields, and the 7 processor operating modes.",
            "Explain ARM Data Processing instructions with Barrel Shifter operations and Load-Store addressing modes (Pre-indexed, Post-indexed, Multiple register LDM/STM).",
            "Compare IRQ and FIQ exception handling in ARM processors. How is interrupt latency minimized in FIQ?"
          ]
        },
        {
          code: "BCS403",
          title: "Database Management Systems (DBMS)",
          category: "IPCC (Integrated Theory + SQL/MongoDB Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Databases & Entity-Relationship (ER) Model",
              topics: [
                "Introduction, Characteristics of the Database Approach, Actors on the scene, Workers behind the scene, Advantages of using the DBMS approach",
                "Data Models, Schemas, and Instances, Three-Schema Architecture and Data Independence (Logical and Physical)",
                "Database Languages and Interfaces, The Database System Environment, Centralized and Client/Server Architectures",
                "Entity-Relationship (ER) Model: Entity Types, Entity Sets, Attributes, and Keys, Relationship Types, Roles, and Structural Constraints (Cardinality Ratio and Participation), Weak Entity Types, ER Diagrams"
              ]
            },
            {
              number: 2,
              title: "Relational Model, Relational Algebra & ER-to-Relational Mapping",
              topics: [
                "Relational Model Concepts: Domains, Attributes, Tuples, and Relations",
                "Relational Model Constraints and Relational Database Schemas (Domain, Key, Entity Integrity, and Referential Integrity constraints), Update Operations and Dealing with Constraint Violations",
                "Relational Algebra: Unary Relational Operations (SELECT σ, PROJECT π, RENAME ρ), Relational Algebra Operations from Set Theory (UNION, INTERSECTION, MINUS, CARTESIAN PRODUCT), Binary Relational Operations (JOIN, Natural Join, Outer Joins, DIVISION), Aggregate Functions and Grouping",
                "Relational Database Design Using ER-to-Relational Mapping (7-step algorithm)"
              ]
            },
            {
              number: 3,
              title: "SQL: Advances Queries, Triggers, Views & Embedded SQL",
              topics: [
                "SQL Data Definition and Data Types, Specifying Constraints in SQL, Basic Retrieval Queries in SQL (SELECT-FROM-WHERE), INSERT, DELETE, and UPDATE Statements",
                "More Complex SQL Retrieval Queries: Comparisons Involving NULL and Three-Valued Logic, Nested Queries, Correlated Nested Queries, EXISTS and UNIQUE Functions, Joined Tables in SQL and Outer Joins, Aggregate Functions, GROUP BY and HAVING Clauses",
                "Specifying Constraints as Assertions and Actions as Triggers, Views (Virtual Tables) in SQL",
                "Database Programming: Impedance Mismatch, Embedded SQL, Dynamic SQL, JDBC and SQLJ, Stored Procedures"
              ]
            },
            {
              number: 4,
              title: "Normalization: Functional Dependencies & Normal Forms",
              topics: [
                "Informal Design Guidelines for Relation Schemas (Semantics, Redundant Information and Update Anomalies, Null Values, Spurious Tuples)",
                "Functional Dependencies (FDs): Definition, Inference Rules (Armstrong's Axioms), Equivalence of Sets of FDs, Minimal Sets of FDs (Canonical Cover)",
                "Normal Forms Based on Primary Keys: 1NF, 2NF, 3NF, Boyce-Codd Normal Form (BCNF)",
                "Multivalued Dependency and Fourth Normal Form (4NF), Join Dependencies and Fifth Normal Form (5NF), Properties of Relational Decompositions (Lossless-Join and Dependency Preservation)"
              ]
            },
            {
              number: 5,
              title: "Transaction Processing, Concurrency Control & Recovery",
              topics: [
                "Introduction to Transaction Processing: Single-User vs Multiuser Systems, Transactions, Read and Write Operations, Need for Concurrency Control (Lost Update, Temporary Update/Dirty Read, Incorrect Summary problems), Need for Recovery",
                "Transaction and System Concepts: Transaction States, System Log, Commit Point, Desirable Properties of Transactions (ACID properties)",
                "Characterizing Schedules Based on Recoverability and Serializability (Conflict Serializability and Precedence Graph)",
                "Two-Phase Locking (2PL) Techniques for Concurrency Control (Basic, Conservative, Strict, Rigorous 2PL), Dealing with Deadlock and Starvation, Timestamp Ordering, Recovery Concepts (Deferred Update NO-UNDO/REDO, Immediate Update UNDO/REDO, Shadow Paging, ARIES)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the Three-Schema Architecture of DBMS with a neat diagram and differentiate between Logical and Physical Data Independence.",
            "Explain the 7-step algorithm for ER-to-Relational mapping with a Company Database schema example. Write Relational Algebra expressions for complex queries.",
            "Explain 1NF, 2NF, 3NF, and BCNF with functional dependency examples and decomposition into lossless-join normal forms. Also explain ACID properties and Two-Phase Locking (2PL)."
          ]
        },
        {
          code: "BCS405A",
          title: "Discrete Mathematical Structures (DMS)",
          category: "PCC (Math Elective — Logic, Graphs, Combinatorics)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Fundamentals of Logic",
              topics: [
                "Basic Connectives and Truth Tables, Logic Equivalence – The Laws of Logic, Logical Implication – Rules of Inference",
                "The Use of Quantifiers (Universal and Existential), Quantifiers, Definitions and the Proofs of Theorems (Direct proof, Contrapositive, Contradiction)"
              ]
            },
            {
              number: 2,
              title: "Properties of the Integers and Counting Principles",
              topics: [
                "Mathematical Induction, The Well Ordering Principle",
                "The Rules of Sum and Product, Permutations, Combinations, The Binomial Theorem, Combinations with Repetition",
                "The Pigeonhole Principle, The Principle of Inclusion and Exclusion, Derangements"
              ]
            },
            {
              number: 3,
              title: "Relations and Functions",
              topics: [
                "Cartesian Products and Relations, Functions – Plain and One-to-One, Onto Functions, The Pigeonhole Principle, Function Composition and Inverse Functions",
                "Properties of Relations (Reflexive, Symmetric, Antisymmetric, Transitive), Computer Recognition – Zero-One Matrices and Directed Graphs",
                "Partial Orders – Hasse Diagrams, Equivalence Relations and Partitions"
              ]
            },
            {
              number: 4,
              title: "Recurrence Relations",
              topics: [
                "First Order Linear Recurrence Relation",
                "Second Order Linear Homogeneous Recurrence Relations with Constant Coefficients",
                "Non-homogeneous Recurrence Relations, The Method of Generating Functions"
              ]
            },
            {
              number: 5,
              title: "Introduction to Graph Theory and Group Theory",
              topics: [
                "Definitions and Examples, Subgraphs, Complements, and Graph Isomorphism, Vertex Degree: Euler Trails and Circuits",
                "Planar Graphs, Hamilton Paths and Cycles, Graph Coloring and Chromatic Polynomials",
                "Groups: Definitions, Examples, and Elementary Properties, Homomorphisms, Isomorphisms, and Cyclic Groups, Cosets and Lagrange's Theorem"
              ]
            }
          ],
          sampleQuestions: [
            "Test the validity of logical arguments using Rules of Inference and Laws of Logic. Explain universal and existential quantifiers.",
            "Define Partial Order Relation (POSET) and Equivalence Relation. Draw the Hasse Diagram for the divisibility relation on D_36 and find extremal elements.",
            "Solve second-order linear homogeneous and non-homogeneous recurrence relations. Define Graph Isomorphism, Euler Circuit, and Planar Graphs (Kuratowski's theorem)."
          ]
        },
        {
          code: "BBOC407",
          title: "Biology for Computer Engineers",
          category: "BSC (Bio-inspired Computing & Bioinformatics)",
          credits: 2,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Biomolecules and Their Applications",
              topics: [
                "Carbohydrates, Nucleic acids (DNA/RNA as information storage, DNA computing), Proteins, Lipids, Enzymes (Biosensors)"
              ]
            },
            {
              number: 2,
              title: "Human Organ Systems as Bio-Designs",
              topics: [
                "Brain as a CPU System (CNS, PNS, EEG, Neural Networks), Eye as a Camera System, Heart as a Pump System (ECG, Pacemakers), Lungs as Purification System, Kidney as Filtration System"
              ]
            },
            {
              number: 3,
              title: "Nature-Bioinspired Materials and Mechanisms",
              topics: [
                "Echolocation (Ultrasonography, SONAR), Photosynthesis (Bionic leaf, Photovoltaic cells), Bird flying (GPS and Aircrafts), Lotus leaf effect (Superhydrophobic surfaces), Shark skin, Kingfisher beak (Bullet train)"
              ]
            },
            {
              number: 4,
              title: "Trends in Bioengineering",
              topics: [
                "Bioprinting techniques, 3D printing of ear, bone and skin, Electrical tongue and electrical nose in food science, DNA Origami and Biocomputing, Bioimaging and AI for disease diagnosis"
              ]
            }
          ],
          sampleQuestions: [
            "Compare the Human Brain with a Computer CPU architecture and explain how Biological Neural Networks inspire Artificial Neural Networks (ANN).",
            "Explain DNA Computing and DNA Origami as emerging storage and computation paradigms.",
            "Discuss nature-inspired engineering mechanisms: Lotus leaf effect, Kingfisher beak in Shinkansen bullet trains, and Echolocation."
          ]
        }
      ]
    },
    {
      semester: 5,
      title: "Semester 5 (Software Engineering, Computer Networks, TOC & AI)",
      credits: 22,
      subjects: [
        {
          code: "BCS501",
          title: "Software Engineering & Project Management",
          category: "PCC (SDLC, Agile, Testing & Project Management)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction & Process Models",
              topics: [
                "The Nature of Software, Defining the Discipline, The Software Process, Software Engineering Practice, Software Myths",
                "A Generic Process Model, Process Assessment and Improvement",
                "Prescriptive Process Models: The Waterfall Model, Incremental Process Models, Evolutionary Process Models (Prototyping, Spiral), Concurrent Models",
                "Specialized Process Models, The Unified Process, Personal and Team Process Models"
              ]
            },
            {
              number: 2,
              title: "Agile Development & Understanding Requirements",
              topics: [
                "What is Agility? Agility and the Cost of Change, What is an Agile Process?",
                "Extreme Programming (XP), Scrum, Other Agile Process Models (Adaptive Software Development, DSDM, Crystal, FDD)",
                "Requirements Engineering: Establishing the Groundwork, Eliciting Requirements, Developing Use Cases, Building the Analysis Model (Scenario-Based, UML Class-Based, Behavioral, Flow-Oriented Models), Negotiating and Validating Requirements"
              ]
            },
            {
              number: 3,
              title: "Software Design, Quality & Testing Strategies",
              topics: [
                "Design within the Context of Software Engineering, The Design Process, Design Concepts (Abstraction, Architecture, Patterns, Separation of Concerns, Modularity, Information Hiding, Functional Independence: Cohesion and Coupling, Refactoring)",
                "Architectural Design, Component-Level Design, User Interface Design",
                "Software Quality Assurance (SQA), Software Testing Strategies: Unit Testing, Integration Testing (Top-down, Bottom-up, Regression, Smoke), Validation Testing, System Testing, White-Box Testing (Basis Path Testing, Cyclomatic Complexity) and Black-Box Testing (Equivalence Partitioning, Boundary Value Analysis)"
              ]
            },
            {
              number: 4,
              title: "Software Project Management & Planning",
              topics: [
                "Introduction to Software Project Management, Project Management vs Other Types of Project, Activities Covered by Software Project Management (Feasibility, Planning, Execution)",
                "Stepwise Project Planning: Select Project, Identify Project Scope and Objectives, Identify Project Infrastructure, Analyse Project Characteristics, Identify Project Products and Activities, Estimate Effort for Each Activity, Identify Activity Risks, Allocate Resources, Review/Publicize Plan",
                "Programme Management and Project Evaluation (Cost-Benefit Analysis, NPV, IRR, Payback Period, Risk Evaluation)"
              ]
            },
            {
              number: 5,
              title: "Software Effort Estimation, Activity Planning & Risk Management",
              topics: [
                "Software Effort Estimation: Where are Estimates Done? Problems with Over- and Under-Estimates, Basis for Software Estimating, Albrecht Function Point Analysis (FPA), COCOMO II (Constructive Cost Model)",
                "Activity Planning: Objectives, Project Schedules, Sequencing and Scheduling Activities, Network Planning Models (CPM, PERT, Precedence Networks, Critical Path, Float/Slack)",
                "Risk Management: Categories of Risk, Framework for Dealing with Risk, Risk Identification, Assessment, Planning and Management, Boehm's Top 10 Risks"
              ]
            }
          ],
          sampleQuestions: [
            "Compare the Waterfall Model, Spiral Model, and Agile Scrum Framework with neat lifecycle diagrams and state when each is appropriate.",
            "Explain Functional Independence in Software Design. Compare different levels of Cohesion and Coupling. Also explain Basis Path Testing and how to compute Cyclomatic Complexity V(G).",
            "Explain COCOMO-II estimation model and Albrecht's Function Point Analysis (FPA). How is the Critical Path determined using CPM/PERT network diagrams?"
          ]
        },
        {
          code: "BCS502",
          title: "Computer Networks",
          category: "IPCC (Integrated Networking Theory + Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Computer Networks & Physical Layer",
              topics: [
                "Data Communications: Components, Data Representation, Data Flow, Networks: Network Criteria, Physical Structures, Network Types (LAN, MAN, WAN), Switching (Circuit-Switched and Packet-Switched Networks)",
                "Protocol Layering: TCP/IP Protocol Suite and OSI Reference Model (Layer responsibilities, Encapsulation/Decapsulation)",
                "Physical Layer: Transmission Media – Guided Media (Twisted-Pair, Coaxial, Fiber-Optic Cable) and Unguided Media (Radio Waves, Microwaves, Infrared)",
                "Packet Switching: Datagram Networks and Virtual-Circuit Networks"
              ]
            },
            {
              number: 2,
              title: "The Data Link Layer and Media Access Control (MAC)",
              topics: [
                "Introduction to Data-Link Layer: Nodes and Links, Services, Two Sublayers, Link-Layer Addressing (ARP - Address Resolution Protocol)",
                "Error Detection and Correction: Block Coding, Hamming Distance, Parity-Check Code, Cyclic Redundancy Check (CRC) with polynomial generator, Checksum",
                "Data Link Control (DLC): Framing (Character-oriented Byte Stuffing and Bit-oriented Bit Stuffing), Flow and Error Control, HDLC, Point-to-Point Protocol (PPP)",
                "Media Access Control (MAC): Random Access (ALOHA, Slotted ALOHA, CSMA, CSMA/CD, CSMA/CA), Controlled Access (Reservation, Polling, Token Passing), Channelization (FDMA, TDMA, CDMA)"
              ]
            },
            {
              number: 3,
              title: "Wired/Wireless LANs and The Network Layer",
              topics: [
                "Wired LANs: Ethernet Protocol (IEEE 802.3 Standard Ethernet MAC frame, Minimum and Maximum frame lengths), Fast Ethernet, Gigabit Ethernet",
                "Wireless LANs: IEEE 802.11 Architecture (BSS, ESS), MAC Sublayer (DCF, PCF, Hidden and Exposed Station problems), Bluetooth Architecture (Piconet, Scatternet)",
                "Network Layer Services: Packetizing, Routing and Forwarding, IPv4 Addresses (Classful and Classless CIDR Addressing, Subnetting, NAT, DHCP)",
                "IPv4 Datagram Format, Fragmentation, ICMPv4, Mobile IP"
              ]
            },
            {
              number: 4,
              title: "Unicast Routing, Multicast Routing & Next Generation IP (IPv6)",
              topics: [
                "Routing Algorithms: Distance-Vector Routing (Bellman-Ford, Count-to-Infinity, Split Horizon), Link-State Routing (Dijkstra's Algorithm), Path-Vector Routing",
                "Unicast Routing Protocols: Internet Structure (Autonomous Systems), RIP (Routing Information Protocol), OSPF (Open Shortest Path First), BGP (Border Gateway Protocol)",
                "Multicast Routing: IGMP, Multicast Routing Trees",
                "Next Generation IP: IPv6 Addressing, IPv6 Packet Format and Extension Headers, Transition from IPv4 to IPv6 (Dual Stack, Tunneling, Header Translation)"
              ]
            },
            {
              number: 5,
              title: "The Transport Layer and Application Layer",
              topics: [
                "Transport-Layer Services: Process-to-Process Communication (Port numbers, Socket addresses), Connectionless vs Connection-Oriented Service",
                "Transport-Layer Protocols: Stop-and-Wait, Go-Back-N (GBN), Selective Repeat (SR), Piggybacking",
                "User Datagram Protocol (UDP): Datagram format, UDP Services and Applications",
                "Transmission Control Protocol (TCP): TCP Services, Segment Format, Connection Establishment (3-Way Handshake) and Termination, Flow Control, Error Control, TCP Congestion Control (Slow Start, Congestion Avoidance, Fast Retransmit/Recovery)",
                "Application Layer: Client-Server and Peer-to-Peer Paradigms, HTTP, FTP, Electronic Mail (SMTP, POP3, IMAP), DNS (Domain Name System), SSH"
              ]
            }
          ],
          sampleQuestions: [
            "Compare the TCP/IP Protocol Suite and the 7-layer OSI Reference Model. Explain CRC (Cyclic Redundancy Check) codeword generation and checking with generator polynomial G(x) = x³ + x + 1.",
            "Explain CSMA/CD and CSMA/CA protocols with flowcharts. How does IEEE 802.11 solve the Hidden Station Problem using RTS/CTS?",
            "Explain Distance Vector Routing (Bellman-Ford) vs Link State Routing (Dijkstra). Draw the TCP Segment Header format and explain the 3-Way Handshake and TCP Congestion Control."
          ]
        },
        {
          code: "BCS503",
          title: "Theory of Computation (TOC)",
          category: "PCC (Automata Theory, Formal Languages & Computability)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Automata Theory and Finite Automata",
              topics: [
                "Why study Automata Theory? The Central Concepts of Automata Theory: Alphabets, Strings, Languages, Problems",
                "Deterministic Finite Automata (DFA): Definition, How a DFA processes strings, Simpler notations (Transition diagram and Transition table), Extending the transition function to strings, The language of a DFA",
                "Nondeterministic Finite Automata (NFA): Definition, Extended transition function, Equivalence of NFA and DFA (Subset Construction)",
                "Finite Automata with Epsilon-Transitions (ε-NFA): Epsilon-closures, Eliminating ε-transitions, Minimization of DFA (Table-filling / Myhill-Nerode equivalence method)"
              ]
            },
            {
              number: 2,
              title: "Regular Expressions and Regular Languages",
              topics: [
                "Regular Expressions: The Operators of Regular Expressions, Building Regular Expressions, Precedence of Operators",
                "Finite Automata and Regular Expressions: From DFA to Regular Expressions (State Elimination Method), Converting Regular Expressions to Automata (Thompson's ε-NFA Construction), Arden's Theorem",
                "Proving Languages Not to Be Regular: The Pumping Lemma for Regular Languages and its applications",
                "Closure Properties of Regular Languages (Union, Concatenation, Kleene Star, Complementation, Intersection, Difference, Reversal, Homomorphism), Decision Properties of Regular Languages"
              ]
            },
            {
              number: 3,
              title: "Context-Free Grammars (CFG) and Languages (CFL)",
              topics: [
                "Context-Free Grammars: Definition, Derivations (Leftmost and Rightmost derivations), The Language of a Grammar, Sentential Forms",
                "Parse Trees: Constructing Parse Trees, The Yield of a Parse Tree, Inference, Derivations, and Parse Trees",
                "Ambiguity in Grammars and Languages: Ambiguous Grammars, Removing Ambiguity, Leftmost derivations as a way to express ambiguity, Inherent Ambiguity",
                "Simplification of CFGs (Eliminating Useless Symbols, ε-Productions, and Unit Productions), Normal Forms: Chomsky Normal Form (CNF) and Greibach Normal Form (GNF)"
              ]
            },
            {
              number: 4,
              title: "Pushdown Automata (PDA) and Properties of CFLs",
              topics: [
                "Definition of the Pushdown Automaton: Informal introduction, Formal definition of PDA, A graphical notation for PDAs, Instantaneous Descriptions (IDs) of a PDA",
                "The Languages of a PDA: Acceptance by Final State and Acceptance by Empty Stack, Equivalence of Acceptance by Final State and Empty Stack",
                "Equivalence of PDAs and CFGs: From Grammars to Pushdown Automata, From PDAs to Grammars, Deterministic Pushdown Automata (DPDA)",
                "The Pumping Lemma for Context-Free Languages, Closure Properties of CFLs"
              ]
            },
            {
              number: 5,
              title: "Introduction to Turing Machines and Undecidability",
              topics: [
                "The Turing Machine (TM): Notation for the Turing Machine, Instantaneous Descriptions for TMs, Transition Diagrams for TMs, The Language of a TM, Turing Machines and Halting",
                "Programming Techniques for Turing Machines, Extensions to the Basic Turing Machine (Multitape TMs, Nondeterministic TMs), Restricted TMs, Turing Machines and Computers",
                "Chomsky Hierarchy of Languages (Type 0, Type 1, Type 2, Type 3)",
                "Undecidability: A Language That Is Not Recursively Enumerable, An Undecidable Problem That Is RE (The Halting Problem, Universal Turing Machine), Post's Correspondence Problem (PCP), Quantum Computation overview"
              ]
            }
          ],
          sampleQuestions: [
            "Convert a given ε-NFA to an equivalent DFA using Subset Construction, and minimize a given DFA using the Table-Filling Algorithm.",
            "State and prove the Pumping Lemma for Regular Languages. Show that L = {a^n b^n | n ≥ 0} and L = {a^p | p is prime} are not regular.",
            "Design a Pushdown Automaton (PDA) for L = {wcw^R | w ∈ (a+b)*} and a Turing Machine (TM) for L = {a^n b^n c^n | n ≥ 1}. Convert a given CFG into Chomsky Normal Form (CNF)."
          ]
        },
        {
          code: "BCS504",
          title: "Web Technology Lab / Full Stack Development",
          category: "PCC / Lab (HTML, CSS, JS, PHP, AJAX, jQuery)",
          credits: 1,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "HTML5, CSS3 & Responsive Design",
              topics: [
                "Semantic HTML5 elements, CSS Selectors, Specificity, Flexbox, CSS Grid, Transitions and Animations"
              ]
            },
            {
              number: 2,
              title: "Client-Side Scripting with JavaScript & jQuery",
              topics: [
                "DOM Manipulation, Event Handling, JSON Parsing, AJAX XMLHttpRequest & Fetch API, jQuery selectors and effects"
              ]
            },
            {
              number: 3,
              title: "Server-Side Scripting with PHP & MySQL",
              topics: [
                "PHP syntax, arrays, superglobals ($_GET, $_POST, $_SESSION, $_COOKIE), File handling, MySQL database connectivity using PDO/MySQLi"
              ]
            }
          ],
          sampleQuestions: [
            "Write a PHP script to track page visitor count and connect to a MySQL database to sort student records.",
            "Demonstrate AJAX and JSON parsing using JavaScript Fetch API and jQuery."
          ]
        },
        {
          code: "BCS515B",
          title: "Artificial Intelligence (Professional Elective - I)",
          category: "PEC (Professional Elective)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Artificial Intelligence & Intelligent Agents",
              topics: [
                "What is AI? Acting Humanly (Turing Test), Thinking Humanly, Thinking Rationally, Acting Rationally, Foundations and History of AI",
                "Intelligent Agents: Agents and Environments, Good Behavior: The Concept of Rationality (PEAS description), The Nature of Environments (Fully/Partially observable, Deterministic/Stochastic, Episodic/Sequential, Static/Dynamic, Discrete/Continuous)",
                "The Structure of Agents: Simple Reflex Agents, Model-Based Reflex Agents, Goal-Based Agents, Utility-Based Agents, Learning Agents"
              ]
            },
            {
              number: 2,
              title: "Solving Problems by Searching (Uninformed & Informed Search)",
              topics: [
                "Problem-Solving Agents, Well-defined problems and solutions, Formulating problems (8-Puzzle, 8-Queens, Vacuum World, Route finding)",
                "Uninformed Search Strategies: Breadth-First Search (BFS), Uniform-Cost Search (UCS), Depth-First Search (DFS), Depth-Limited Search, Iterative Deepening Depth-First Search (IDDFS), Bidirectional Search",
                "Informed (Heuristic) Search Strategies: Greedy Best-First Search, A* Search (Admissibility and Consistency of Heuristics), Memory-Bounded Heuristic Search (IDA*, RBFS, SMA*), Heuristic Functions"
              ]
            },
            {
              number: 3,
              title: "Beyond Classical Search, Adversarial Search & Logical Agents",
              topics: [
                "Local Search Algorithms and Optimization Problems: Hill-Climbing Search, Simulated Annealing, Local Beam Search, Genetic Algorithms",
                "Adversarial Search: Games, Optimal Decisions in Games (Minimax Algorithm), Alpha-Beta Pruning",
                "Logical Agents: Knowledge-Based Agents, The Wumpus World, Logic, Propositional Logic: A Very Simple Logic, Propositional Theorem Proving (Resolution, Forward and Backward Chaining)"
              ]
            },
            {
              number: 4,
              title: "First-Order Logic (FOL) & Inference in First-Order Logic",
              topics: [
                "Representation Revisited, Syntax and Semantics of First-Order Logic (Models, Symbols, Terms, Atomic and Complex Sentences, Quantifiers)",
                "Using First-Order Logic, Knowledge Engineering in First-Order Logic",
                "Propositional vs First-Order Inference, Unification and Lifting, Forward Chaining, Backward Chaining, Resolution in FOL (Conjunctive Normal Form, Skolemization)"
              ]
            },
            {
              number: 5,
              title: "Classical Planning & Uncertain Knowledge and Reasoning",
              topics: [
                "Definition of Classical Planning (PDDL), Algorithms for Planning as State-Space Search, Planning Graphs",
                "Quantifying Uncertainty: Acting under Uncertainty, Basic Probability Notation, Inference Using Full Joint Distributions, Independence, Bayes' Rule and Its Use"
              ]
            }
          ],
          sampleQuestions: [
            "Give the PEAS description for an Automated Taxi Driver and Medical Diagnosis System. Explain the four types of Agent architectures with block diagrams.",
            "Explain A* Search Algorithm. Define Admissible and Consistent heuristics and trace A* on a graph / 8-puzzle problem.",
            "Explain the Minimax algorithm with Alpha-Beta Pruning on a game tree. Also explain Unification and Resolution Refutation in First-Order Logic (FOL)."
          ]
        },
        {
          code: "BRMK557",
          title: "Research Methodology and Intellectual Property Rights (RM & IPR)",
          category: "AEC / Mandatory Course",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Research Methodology",
              topics: [
                "Meaning, Objectives, Motivation and Types of Research (Descriptive vs Analytical, Applied vs Fundamental, Quantitative vs Qualitative, Conceptual vs Empirical)",
                "Research Process, Criteria of Good Research, Defining the Research Problem, Literature Review"
              ]
            },
            {
              number: 2,
              title: "Research Design, Sampling and Data Collection",
              topics: [
                "Meaning and Need for Research Design, Features of a Good Design, Important Concepts Relating to Research Design",
                "Sampling Design: Steps, Criteria, Characteristics of a Good Sample Design, Different Types of Sample Designs (Probability and Non-probability sampling)",
                "Measurement, Scaling, Data Collection (Primary and Secondary data), Interpretation and Report Writing, Plagiarism and Research Ethics"
              ]
            },
            {
              number: 3,
              title: "Introduction to Intellectual Property Rights (IPR) and Patents",
              topics: [
                "Types of IP (Patents, Trademarks, Copyrights, Geographical Indications, Industrial Designs, Trade Secrets, Semiconductor IC Layout Design)",
                "International Organizations and Treaties (WIPO, TRIPS, Paris Convention, Patent Cooperation Treaty - PCT)",
                "Patents: Conditions for Patentability (Novelty, Inventive Step/Non-obviousness, Industrial Application), Non-patentable inventions (Section 3 & 4 of Indian Patent Act), Procedure for Grant of Patent in India"
              ]
            },
            {
              number: 4,
              title: "Copyrights and Trademarks",
              topics: [
                "Copyrights: Classes of Works, Ownership, Term of Copyright, Fair Use Doctrine, Software Copyrights, Infringement and Remedies",
                "Trademarks: Functions, Types of Trademarks, Registration Procedure, Infringement and Passing Off"
              ]
            },
            {
              number: 5,
              title: "Industrial Designs, Geographical Indications & Case Studies",
              topics: [
                "Industrial Designs: Definition, Registration, Piracy of Registered Design",
                "Geographical Indications (GI): Difference between GI and Trademark, Famous Indian GIs (Darjeeling Tea, Mysore Silk, Channapatna Toys)",
                "Case Studies on Patents (Basmati Rice, Turmeric, Neem) and IT/Software Patents"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the steps involved in the Research Process with a flowchart. Differentiate between Research Methods and Research Methodology.",
            "What are the criteria for Patentability under the Indian Patent Act? Explain the step-by-step procedure for obtaining a Patent in India.",
            "Differentiate between Patents, Copyrights, Trademarks, and Geographical Indications (GI). Discuss the Turmeric, Neem, and Basmati Rice biopiracy patent case studies."
          ]
        }
      ]
    },
    {
      semester: 6,
      title: "Semester 6 (Cloud Computing, Machine Learning & Compiler Design)",
      credits: 22,
      subjects: [
        {
          code: "BCS601",
          title: "Cloud Computing (Full Stack / Distributed Cloud)",
          category: "IPCC (Integrated Cloud Theory + Lab)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Distributed System Models and Enabling Technologies",
              topics: [
                "Scalable Computing over the Internet: The Age of Internet Computing, Scalable Computing Trends and New Paradigms, Internet of Things and Cyber-Physical Systems",
                "Technologies for Network-Based Systems: Multi-core CPUs and Multithreading Technologies, GPU Computing, Memory, Storage, and Wide-Area Networking",
                "System Models for Distributed and Cloud Computing: Clusters of Cooperative Computers, Grid Computing Infrastructures, Peer-to-Peer Network Families, Cloud Computing over the Internet",
                "Software Environments for Distributed Systems and Clouds: Service-Oriented Architecture (SOA), Performance, Security, and Energy Efficiency"
              ]
            },
            {
              number: 2,
              title: "Virtual Machines and Virtualization of Clusters and Data Centers",
              topics: [
                "Implementation Levels of Virtualization: Levels of Virtualization Implementation (ISA, Hardware, OS, Library, Application), VMM Design Requirements and Providers",
                "Virtualization Structures/Tools and Mechanisms: Hypervisor and Xen Architecture (Type-1 Bare-Metal vs Type-2 Hosted Hypervisors), Binary Translation with Full Virtualization, Para-Virtualization with Compiler Support",
                "Virtualization of CPU, Memory, and I/O Devices, Virtual Clusters and Resource Management, Virtualization for Data-Center Automation, Docker Containers vs VMs"
              ]
            },
            {
              number: 3,
              title: "Cloud Platform Architecture over Virtualized Data Centers",
              topics: [
                "Cloud Computing and Service Models: Public, Private, Hybrid, and Community Clouds; Infrastructure as a Service (IaaS), Platform as a Service (PaaS), Software as a Service (SaaS)",
                "Data-Center Design and Interconnection Networks, Architectural Design of Compute and Storage Clouds",
                "Public Cloud Platforms: AWS (EC2, S3), Google App Engine (GAE), Microsoft Azure; Inter-cloud Resource Management",
                "Cloud Security and Trust Management: Cloud Security Defense Strategies, Distributed Intrusion/Anomaly Detection, Data and Software Protection Techniques"
              ]
            },
            {
              number: 4,
              title: "Cloud Programming and Software Environments",
              topics: [
                "Features of Cloud and Grid Platforms, Parallel and Distributed Programming Paradigms: MapReduce, Twister, and Iterative MapReduce",
                "Hadoop Library from Apache (HDFS Architecture: NameNode, DataNode, Block Replication), Dryad and DryadLINQ from Microsoft, Sawzall and Pig Latin",
                "Programming Support of Google App Engine (GFS - Google File System, BigTable, Chubby), Programming on Amazon AWS and Microsoft Azure, OpenStack & Aneka"
              ]
            },
            {
              number: 5,
              title: "Cloud Application Development, Serverless & Microservices",
              topics: [
                "Cloud Application Requirements, Cloud-Native Architecture & Microservices",
                "Container Orchestration (Kubernetes architecture: Pods, Nodes, Control Plane, Services)",
                "Serverless Computing (Function-as-a-Service / AWS Lambda), Cloud Cost Management, SLA Monitoring, Scientific and Business Cloud Applications"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the different implementation levels of Virtualization. Compare Full Virtualization, Para-Virtualization, and Hardware-Assisted Virtualization with Xen architecture.",
            "Compare IaaS, PaaS, and SaaS cloud service models and Public, Private, and Hybrid cloud deployment models with examples from AWS, GCP, and Azure.",
            "Explain the MapReduce programming model and HDFS (Hadoop Distributed File System) architecture with NameNode and DataNode workflow diagrams."
          ]
        },
        {
          code: "BCS602",
          title: "Machine Learning",
          category: "PCC (Core Machine Learning)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Machine Learning & Concept Learning",
              topics: [
                "Need for Machine Learning, Machine Learning Explained, Machine Learning in Relation to Other Fields, Types of Machine Learning (Supervised, Unsupervised, Semi-supervised, Reinforcement Learning), Challenges of Machine Learning (Overfitting, Underfitting, Bias-Variance Tradeoff), Machine Learning Process (CRISP-DM)",
                "Understanding Data: Bivariate and Multivariate Data, Data Preprocessing, Feature Engineering and Dimensionality Reduction (PCA - Principal Component Analysis, SVD)",
                "Concept Learning: Concept Learning Task, Find-S Algorithm, Version Spaces and Candidate Elimination Algorithm, Inductive Bias"
              ]
            },
            {
              number: 2,
              title: "Linear Models & Decision Tree Learning",
              topics: [
                "Basic Linear Algebra in ML, Linear Regression: Univariate and Multivariate Linear Regression, Gradient Descent, Regularization (Ridge L2, Lasso L1), Logistic Regression",
                "Decision Tree Learning: Decision Tree Representation, Appropriate Problems for Decision Tree Learning",
                "The Basic Decision Tree Learning Algorithm (ID3, C4.5, CART): Entropy, Information Gain, Gain Ratio, Gini Index",
                "Hypothesis Space Search in Decision Tree Learning, Inductive Bias in Decision Tree Learning, Issues in Decision Tree Learning (Avoiding Overfitting, Pruning, Continuous-Valued Attributes, Missing Attribute Values)"
              ]
            },
            {
              number: 3,
              title: "Artificial Neural Networks (ANN) & Bayesian Learning",
              topics: [
                "Artificial Neural Networks: Neural Network Representation, Appropriate Problems for Neural Network Learning, Perceptrons (Representational Power, Perceptron Training Rule, Gradient Descent and Delta Rule)",
                "Multilayer Networks and the Backpropagation Algorithm (Derivation of weight updates, Momentum, Activation functions: Sigmoid, Tanh, ReLU, Softmax)",
                "Bayesian Learning: Bayes Theorem and Concept Learning, Maximum Likelihood (ML) and Maximum A Posteriori (MAP) Hypotheses, Minimum Description Length Principle, Bayes Optimal Classifier, Naive Bayes Classifier, Bayesian Belief Networks, The EM Algorithm"
              ]
            },
            {
              number: 4,
              title: "Instance-Based Learning, Support Vector Machines & Ensemble Methods",
              topics: [
                "Instance-Based Learning: k-Nearest Neighbor (k-NN) Learning, Distance Metrics (Euclidean, Manhattan, Minkowski), Locally Weighted Regression, Radial Basis Functions (RBF), Case-Based Reasoning",
                "Support Vector Machines (SVM): Maximum Margin Classifier, Linearly Separable and Non-linearly Separable Data, Slack Variables, The Kernel Trick (Polynomial, RBF/Gaussian Kernels)",
                "Ensemble Learning: Bagging, Random Forests, Boosting (AdaBoost, Gradient Boosting)"
              ]
            },
            {
              number: 5,
              title: "Clustering Algorithms & Reinforcement Learning",
              topics: [
                "Unsupervised Learning & Clustering: Partitioning Methods (k-Means and k-Medoids Clustering), Hierarchical Clustering (Agglomerative and Divisive, Dendrograms, Linkage criteria), Density-Based Clustering (DBSCAN)",
                "Evaluating Classification and Clustering Models: Confusion Matrix, Precision, Recall, F1-Score, ROC-AUC, Cross-Validation, Silhouette Score",
                "Reinforcement Learning: The Learning Task, Markov Decision Processes (MDP), Q-Learning (The Q Function, An Algorithm for Learning Q, Convergence, Experimentation Strategies)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the Candidate Elimination Algorithm and Find-S Algorithm with a step-by-step trace on the EnjoySport training dataset.",
            "Explain the ID3 Decision Tree algorithm. Calculate Entropy and Information Gain to determine the root node of a Decision Tree from a given dataset.",
            "Derive the Backpropagation weight update rule for a Multilayer Perceptron (MLP). Also explain Naive Bayes Classifier and k-Means Clustering with numerical examples."
          ]
        },
        {
          code: "BCS613A",
          title: "Compiler Design (Professional Elective - II)",
          category: "PEC (Compilers & Language Processors)",
          credits: 3,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Compilers and Lexical Analysis",
              topics: [
                "Language Processors (Compilers, Interpreters, Hybrid, Cousins of the Compiler: Preprocessor, Assembler, Linker, Loader)",
                "The Structure of a Compiler: Phases of a Compiler (Lexical Analysis, Syntax Analysis, Semantic Analysis, Intermediate Code Generation, Code Optimization, Code Generation, Symbol Table, Error Handler) with statement translation trace",
                "Lexical Analysis: The Role of the Lexical Analyzer, Input Buffering (Buffer Pairs, Sentinels), Specification of Tokens, Recognition of Tokens (Transition Diagrams), The Lexical-Analyzer Generator Lex"
              ]
            },
            {
              number: 2,
              title: "Syntax Analysis (Top-Down and Bottom-Up Parsing)",
              topics: [
                "The Role of the Parser, Error-Recovery Strategies (Panic-Mode, Phrase-Level, Error-Productions, Global-Correction)",
                "Writing a Grammar: Eliminating Ambiguity, Elimination of Left Recursion, Left Factoring",
                "Top-Down Parsing: Recursive-Descent Parsing, FIRST and FOLLOW Sets, LL(1) Grammars, Nonrecursive Predictive Parsing, Error Recovery in Predictive Parsing",
                "Bottom-Up Parsing: Reductions, Handle Pruning, Shift-Reduce Parsing, Conflicts During Shift-Reduce Parsing (Shift/Reduce and Reduce/Reduce)"
              ]
            },
            {
              number: 3,
              title: "LR Parsing (SLR, CLR, LALR) and Parser Generators",
              topics: [
                "Introduction to LR Parsing: Simple LR (SLR) — LR(0) Items, Closure and GOTO operations, LR-Parsing Algorithm, Construction of SLR-Parsing Tables, Viable Prefixes",
                "More Powerful LR Parsers: Canonical LR(1) Items, Constructing LR(1) Sets of Items, Canonical LR(1) (CLR) Parsing Tables, Constructing LALR Parsing Tables",
                "Using Ambiguous Grammars, Parser Generators: Yacc"
              ]
            },
            {
              number: 4,
              title: "Syntax-Directed Translation and Intermediate-Code Generation",
              topics: [
                "Syntax-Directed Definitions (SDD): Inherited and Synthesized Attributes, Evaluating an SDD at the Nodes of a Parse Tree (Annotated Parse Trees)",
                "Evaluation Orders for SDDs: Dependency Graphs, S-Attributed and L-Attributed Definitions, Syntax-Directed Translation Schemes (SDTS)",
                "Intermediate-Code Generation: Variants of Syntax Trees (DAGs for expressions), Three-Address Code (Addresses and Instructions, Quadruples, Triples, Indirect Triples, Static Single-Assignment SSA Form)",
                "Translation of Expressions, Type Checking, Control Flow (Backpatching for Boolean expressions and flow-of-control statements)"
              ]
            },
            {
              number: 5,
              title: "Run-Time Environments, Code Generation and Code Optimization",
              topics: [
                "Run-Time Environments: Storage Organization, Stack Allocation of Space (Activation Trees, Activation Records), Access to Nonlocal Data on the Stack, Heap Management, Garbage Collection",
                "Code Generation: Issues in the Design of a Code Generator, The Target Language, Basic Blocks and Flow Graphs, Next-Use Information, A Simple Code Generator, Register Allocation and Assignment, Peephole Optimization",
                "Machine-Independent Optimizations: The Principal Sources of Optimization (Common Subexpression Elimination, Copy Propagation, Dead-Code Elimination, Constant Folding, Code Motion, Induction Variables and Reduction in Strength)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the 6 phases of a Compiler showing the output of each phase for the statement: position = initial + rate * 60.",
            "Eliminate left recursion, compute FIRST and FOLLOW sets, and construct the LL(1) Predictive Parsing Table for a given grammar.",
            "Construct LR(0) items and SLR(1) / CLR(1) / LALR(1) parsing tables for an expression grammar. Explain Three-Address Code representations (Quadruples, Triples, Indirect Triples) and Issues in the Design of a Code Generator."
          ]
        }
      ]
    },
    {
      semester: 7,
      title: "Semester 7 (Cryptography, Big Data, Deep Learning & Parallel Computing)",
      credits: 20,
      subjects: [
        {
          code: "BCS701",
          title: "Cryptography and Network Security",
          category: "IPCC (Information Security & Applied Cryptography)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Computer Security Concepts, Classical Encryption & Block Ciphers",
              topics: [
                "The OSI Security Architecture (ITU-T X.800): Security Attacks (Passive and Active), Security Services (Authentication, Access Control, Data Confidentiality, Data Integrity, Nonrepudiation), Security Mechanisms, Model for Network Security",
                "Classical Encryption Techniques: Symmetric Cipher Model, Substitution Techniques (Caesar, Monoalphabetic, Playfair, Hill, Polyalphabetic Vigenère, One-Time Pad), Transposition Techniques (Rail Fence, Row Transposition), Steganography",
                "Block Ciphers and the Data Encryption Standard (DES): Feistel Cipher Structure, DES Encryption and Decryption, The Avalanche Effect, Strength of DES"
              ]
            },
            {
              number: 2,
              title: "Advanced Encryption Standard (AES), Block Cipher Modes & Public-Key Cryptography",
              topics: [
                "Advanced Encryption Standard (AES): Finite Field Arithmetic, AES Structure, AES Transformation Functions (Substitute Bytes, ShiftRows, MixColumns, AddRoundKey), AES Key Expansion",
                "Block Cipher Operation: Multiple Encryption and Triple DES (3DES), Electronic Codebook (ECB), Cipher Block Chaining (CBC), Cipher Feedback (CFB), Output Feedback (OFB), Counter (CTR)",
                "Pseudorandom Number Generation and Stream Ciphers (RC4)",
                "Public-Key Cryptography and RSA: Principles of Public-Key Cryptosystems, The RSA Algorithm (Key generation, Encryption, Decryption, Computational aspects, Security of RSA)"
              ]
            },
            {
              number: 3,
              title: "Other Public-Key Cryptosystems, Hash Functions, MACs & Digital Signatures",
              topics: [
                "Diffie-Hellman Key Exchange (Algorithm and Man-in-the-Middle Attack), ElGamal Cryptographic System, Elliptic Curve Arithmetic and Elliptic Curve Cryptography (ECC)",
                "Cryptographic Hash Functions: Applications, Two Simple Hash Functions, Requirements and Security (Preimage, Second Preimage, Collision Resistance), Secure Hash Algorithm (SHA-512)",
                "Message Authentication Codes (MACs): Message Authentication Requirements and Functions, HMAC, CMAC",
                "Digital Signatures: Properties, Requirements, ElGamal and Schnorr Digital Signature Schemes, NIST Digital Signature Algorithm (DSA)"
              ]
            },
            {
              number: 4,
              title: "Key Management, User Authentication & Transport-Level Security",
              topics: [
                "Key Management and Distribution: Symmetric Key Distribution Using Symmetric and Asymmetric Encryption, Distribution of Public Keys, X.509 Certificates, Public-Key Infrastructure (PKI)",
                "Remote User-Authentication Principles: Kerberos (Version 4 and Version 5 dialogue and ticket-granting architecture)",
                "Web Security & Transport-Level Security: Web Security Considerations, Transport Layer Security (TLS / SSL Architecture, Record Protocol, Handshake Protocol), HTTPS, Secure Shell (SSH)"
              ]
            },
            {
              number: 5,
              title: "Electronic Mail Security, IP Security (IPsec) & System Security",
              topics: [
                "Wireless Network Security (IEEE 802.11i / WPA2)",
                "Electronic Mail Security: Pretty Good Privacy (PGP), S/MIME, DomainKeys Identified Mail (DKIM)",
                "IP Security (IPsec): IPsec Overview, Security Associations (SA), Authentication Header (AH), Encapsulating Security Payload (ESP) in Transport and Tunnel Modes, Internet Key Exchange (IKE)",
                "Intruders (IDS), Malicious Software (Viruses, Worms, Trojans, DDoS), Firewalls (Packet Filtering, Stateful Inspection, Application-Level Gateway)"
              ]
            }
          ],
          sampleQuestions: [
            "Explain the OSI Security Architecture (Security Attacks, Services, and Mechanisms). Encrypt the message 'BALLOON' using Playfair Cipher with key 'MONARCHY' and explain the Feistel Cipher structure in DES.",
            "Explain the four transformation stages of AES (SubBytes, ShiftRows, MixColumns, AddRoundKey). Perform encryption and decryption using the RSA algorithm for p=3, q=11, e=7, M=5.",
            "Explain Diffie-Hellman Key Exchange, Kerberos Authentication Protocol, and IPsec Encapsulating Security Payload (ESP) in Transport vs Tunnel mode."
          ]
        },
        {
          code: "BCS702",
          title: "Parallel Computing / Big Data Analytics",
          category: "IPCC (Parallel Architectures, OpenMP, MPI, CUDA & Spark)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Introduction to Parallel Hardware and Parallel Software",
              topics: [
                "Why We Need Ever-Increasing Performance, Why We're Building Parallel Systems, Concurrent, Parallel, and Distributed Systems",
                "Parallel Hardware: Von Neumann Architecture and modifications (Caching, Virtual Memory, Instruction-Level Parallelism, Hardware Multithreading), SIMD, MIMD (Shared-Memory UMA/NUMA and Distributed-Memory systems), Interconnection Networks, Cache Coherence (Snooping and Directory-based)",
                "Parallel Software: Caveats, Coordinating the Processes/Threads, Shared-Memory vs Distributed-Memory programming, Performance: Speedup, Efficiency, Amdahl's Law, Gustafson's Law, Scalability"
              ]
            },
            {
              number: 2,
              title: "Distributed-Memory Programming with MPI",
              topics: [
                "Getting Started with MPI: MPI_Init, MPI_Finalize, Communicators, MPI_Comm_size and MPI_Comm_rank, SPMD Programs, Communication (MPI_Send and MPI_Recv)",
                "The Trapezoidal Rule in MPI, Dealing with I/O",
                "Collective Communication: Tree-Structured Communication, MPI_Reduce, MPI_Allreduce, Broadcast (MPI_Bcast), Data Distributions (Block, Cyclic, Block-Cyclic), Scatter (MPI_Scatter) and Gather (MPI_Gather), MPI Derived Datatypes, Performance Evaluation of MPI Programs"
              ]
            },
            {
              number: 3,
              title: "Shared-Memory Programming with Pthreads and OpenMP",
              topics: [
                "Processes, Threads, and Pthreads: Hello World, Matrix-Vector Multiplication, Critical Sections, Busy-Waiting, Mutexes, Producer-Consumer Synchronization and Semaphores, Barriers and Condition Variables, Read-Write Locks",
                "OpenMP: Pragma directives (#pragma omp parallel), The Trapezoidal Rule, Scope of Variables, The Reduction Clause, The parallel for Directive, Loops in OpenMP, Scheduling Loops (static, dynamic, guided), Producers and Consumers, Queues, Locks, and atomic Directives"
              ]
            },
            {
              number: 4,
              title: "GPU Programming with CUDA",
              topics: [
                "GPGPU and Heterogeneous Computing, CUDA Architecture: Host and Device, Threads, Blocks, and Grids",
                "CUDA Memory Hierarchy (Global, Shared, Constant, Local, Registers), Kernel Functions, Vector Addition and Matrix Multiplication in CUDA, Thread Synchronization (__syncthreads()), Warp Divergence"
              ]
            },
            {
              number: 5,
              title: "Big Data Analytics with Hadoop, Spark & NoSQL",
              topics: [
                "Introduction to Big Data (5 V's: Volume, Velocity, Variety, Veracity, Value), Hadoop Ecosystem (YARN, Hive, Pig, HBase)",
                "Apache Spark: Resilient Distributed Datasets (RDDs), Transformations and Actions, Spark SQL and DataFrames, Spark Streaming",
                "NoSQL Databases: CAP Theorem, Key-Value, Document (MongoDB), Column-Family (Cassandra), and Graph Databases"
              ]
            }
          ],
          sampleQuestions: [
            "Explain Flynn's Taxonomy (SISD, SIMD, MISD, MIMD) and Cache Coherence protocols (Snooping vs Directory-based). State and derive Amdahl's Law for parallel speedup.",
            "Explain Point-to-Point communication (MPI_Send, MPI_Recv) and Collective communication (MPI_Bcast, MPI_Reduce, MPI_Scatter, MPI_Gather) in MPI with C programs.",
            "Write an OpenMP program to compute π or the Trapezoidal Rule using #pragma omp parallel for and reduction clause. Also explain Apache Spark RDD transformations vs actions and the CAP theorem."
          ]
        },
        {
          code: "BCS703",
          title: "Deep Learning",
          category: "PCC (Deep Neural Networks, CNN, RNN, LSTM & Transformers)",
          credits: 4,
          cieMarks: 50,
          seeMarks: 50,
          modules: [
            {
              number: 1,
              title: "Deep Feedforward Networks and Regularization",
              topics: [
                "Historical Trends in Deep Learning, Deep Feedforward Networks (Multilayer Perceptrons), Example: Learning XOR",
                "Gradient-Based Learning: Cost Functions (Maximum Likelihood, Cross-Entropy, Mean Squared Error), Output Units (Linear, Sigmoid, Softmax), Hidden Units (ReLU, Leaky ReLU, ELU, Maxout)",
                "Architecture Design (Universal Approximation Theorem, Depth vs Width), Back-Propagation and Other Differentiation Algorithms (Computational Graphs)",
                "Regularization for Deep Learning: Parameter Norm Penalties (L2 Weight Decay, L1), Dataset Augmentation, Early Stopping, Parameter Tying and Sharing, Dropout, Batch Normalization"
              ]
            },
            {
              number: 2,
              title: "Optimization for Training Deep Models",
              topics: [
                "How Learning Differs from Pure Optimization, Challenges in Neural Network Optimization (Ill-Conditioning, Local Minima, Plateaus, Saddle Points, Cliffs and Exploding Gradients)",
                "Basic Algorithms: Stochastic Gradient Descent (SGD), Momentum, Nesterov Momentum",
                "Algorithms with Adaptive Learning Rates: AdaGrad, RMSProp, Adam",
                "Parameter Initialization Strategies (Xavier/Glorot, He Initialization)"
              ]
            },
            {
              number: 3,
              title: "Convolutional Neural Networks (CNNs)",
              topics: [
                "The Convolution Operation, Motivation (Sparse Interactions, Parameter Sharing, Equivariant Representations)",
                "Pooling (Max Pooling, Average Pooling), Convolution and Pooling as an Infinitely Strong Prior, Variants of the Basic Convolution Function (Stride, Zero-Padding: Valid, Same, Full; 1x1 Convolution)",
                "Classic & Modern CNN Architectures: LeNet-5, AlexNet, VGG-16, Inception (GoogLeNet), ResNet (Skip/Residual Connections)"
              ]
            },
            {
              number: 4,
              title: "Sequence Modeling: Recurrent and Recursive Nets (RNN, LSTM, GRU)",
              topics: [
                "Unfolding Computational Graphs, Recurrent Neural Networks (RNNs): Teacher Forcing, Backpropagation Through Time (BPTT)",
                "Bidirectional RNNs, Encoder-Decoder Sequence-to-Sequence Architectures, Deep Recurrent Networks",
                "The Challenge of Long-Term Dependencies (Vanishing and Exploding Gradients), Long Short-Term Memory (LSTM: Forget, Input, Output Gates and Cell State) and Gated Recurrent Units (GRUs)"
              ]
            },
            {
              number: 5,
              title: "Autoencoders, Generative Models (GANs) & Attention/Transformers",
              topics: [
                "Autoencoders: Undercomplete Autoencoders, Regularized Autoencoders (Sparse, Denoising, Contractive Autoencoders), Variational Autoencoders (VAEs)",
                "Generative Adversarial Networks (GANs): Generator vs Discriminator, Minimax Value Function, Training Stability",
                "Attention Mechanisms and Transformer Architecture: Self-Attention, Multi-Head Attention, Positional Encoding, BERT and GPT Foundations"
              ]
            }
          ],
          sampleQuestions: [
            "Explain how a Deep Feedforward Network solves the non-linearly separable XOR problem. Compare Dropout, L1/L2 Regularization, Early Stopping, and Batch Normalization.",
            "Compare SGD with Momentum, RMSProp, and Adam optimizers with mathematical update equations.",
            "Explain the Convolution and Pooling operations in a CNN (with output dimension formula [(W - K + 2P)/S] + 1) and compare AlexNet, VGG, and ResNet architectures. Also draw and explain the internal gating mechanism of an LSTM cell."
          ]
        }
      ]
    },
    {
      semester: 8,
      title: "Semester 8 (Major Project, Technical Seminar & Internship)",
      credits: 16,
      subjects: [
        {
          code: "BCS801",
          title: "Major Project Phase-II / Technical Seminar",
          category: "PROJ (Capstone Engineering Project)",
          credits: 10,
          cieMarks: 100,
          seeMarks: 100,
          modules: [
            {
              number: 1,
              title: "Problem Formulation, Literature Survey & System Architecture",
              topics: [
                "Identifying real-world engineering problem, IEEE/ACM paper survey, Defining Objectives, Scope, and System Architecture (HLD/LLD)"
              ]
            },
            {
              number: 2,
              title: "Implementation, Experimental Evaluation & VTU Thesis Report",
              topics: [
                "Dataset/System implementation, Benchmarking and ablation studies, VTU Project Report guidelines, Viva-Voce and Publication preparation"
              ]
            }
          ],
          sampleQuestions: [
            "How do you structure a VTU 8th Semester Major Project Report and IEEE Research Paper?",
            "What are the key evaluation rubrics for VTU Major Project Viva-Voce and Technical Seminar?"
          ]
        },
        {
          code: "BCSI802",
          title: "Research / Industry Internship",
          category: "INT (Mandatory Industry/Research Internship)",
          credits: 6,
          cieMarks: 100,
          seeMarks: 100,
          modules: [
            {
              number: 1,
              title: "Industry / Research Internship Execution & Reporting",
              topics: [
                "Daily/weekly work logs, Industry mentor assessment, Internship report formatting as per VTU norms, Final presentation and demonstration"
              ]
            }
          ],
          sampleQuestions: [
            "Generate a VTU-compliant Industry Internship Report outline and weekly progress summary template."
          ]
        }
      ]
    }
  ]
};

// Semester 5 modules corrected against the official VTU syllabus PDF
applyOfficialSem5(VTU_CSE_2022_SYLLABUS);

/**
 * Helper to flatten all subjects across all semesters for quick lookup and RAG indexing.
 */
export function getAllSubjects() {
  const list = [];
  for (const sem of VTU_CSE_2022_SYLLABUS.semesters) {
    for (const subj of sem.subjects) {
      list.push({
        ...subj,
        semester: sem.semester,
        semesterTitle: sem.title
      });
    }
  }
  return list;
}

/**
 * Generates searchable syllabus chunks so the RAG engine can retrieve official VTU syllabus modules
 * and topics automatically for any query.
 */
export function generateSyllabusChunks() {
  const chunks = [];
  for (const sem of VTU_CSE_2022_SYLLABUS.semesters) {
    for (const subj of sem.subjects) {
      for (const mod of subj.modules) {
        const text = [
          `VTU 2022 Scheme | Semester ${sem.semester} | Subject: ${subj.code} - ${subj.title} (${subj.category}, ${subj.credits} Credits)`,
          `Module ${mod.number}: ${mod.title}`,
          `Official Syllabus Topics: ${mod.topics.join('; ')}.`,
          subj.sampleQuestions?.length
            ? `Important VTU Exam Questions for ${subj.code}: ${subj.sampleQuestions.join(' | ')}`
            : ''
        ]
          .filter(Boolean)
          .join('\n');

        chunks.push({
          id: `syllabus_${subj.code}_mod_${mod.number}`,
          sourceType: 'official_syllabus',
          sourceName: `VTU Official Syllabus (${subj.code})`,
          semester: sem.semester,
          subjectCode: subj.code,
          subjectTitle: subj.title,
          moduleNumber: mod.number,
          moduleTitle: mod.title,
          text
        });
      }
    }
  }
  return chunks;
}
