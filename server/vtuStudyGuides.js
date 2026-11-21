/**
 * Built-in Offline VTU CSE Study Notes & High-Yield Reference Answers (2022 Scheme).
 * These provide rich, exam-ready context for every VTU CSE subject right out of the box,
 * and work alongside user-uploaded PDFs, notes, and previous-year question papers.
 */
export const BUILTIN_VTU_STUDY_GUIDES = [
  {
    id: "guide_bcs303_deadlock_bankers",
    semester: 3,
    subjectCode: "BCS303",
    subjectTitle: "Operating Systems",
    moduleNumber: 3,
    moduleTitle: "Process Synchronization and Deadlocks",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS303 Operating Systems (Module 3)",
    text: `VTU Exam Reference Note: Deadlocks & Banker's Algorithm (BCS303 Module 3)
1. Definition of Deadlock: A set of blocked processes each holding a resource and waiting to acquire a resource held by another process in the set.
2. Four Necessary Conditions for Deadlock (Coffman Conditions):
   - Mutual Exclusion: At least one resource must be held in a non-sharable mode.
   - Hold and Wait: A process must be holding at least one resource and waiting to acquire additional resources currently held by other processes.
   - No Preemption: Resources cannot be preempted; a resource can be released only voluntarily by the process holding it after that process has completed its task.
   - Circular Wait: A closed chain of processes {P0, P1, ..., Pn} exists such that P0 waits for a resource held by P1, P1 waits for P2, ..., and Pn waits for P0.
3. Banker's Algorithm (Dijkstra) for Deadlock Avoidance:
   - Data Structures for n processes and m resource types:
     * Available[m]: Vector of length m indicating available instances of each resource.
     * Max[n][m]: Maximum demand of each process.
     * Allocation[n][m]: Resources currently allocated to each process.
     * Need[n][m] = Max[i][j] - Allocation[i][j].
   - Safety Algorithm:
     1) Initialize Work = Available and Finish[i] = false for all i.
     2) Find an index i such that Finish[i] == false and Need[i] <= Work.
     3) Work = Work + Allocation[i]; Finish[i] = true; repeat step 2.
     4) If Finish[i] == true for all i, the system is in a SAFE STATE and a Safe Sequence <P_i1, P_i2, ...> exists.
   - Resource-Request Algorithm (Request_i):
     1) Check Request_i <= Need_i (else error).
     2) Check Request_i <= Available (else wait).
     3) Pretend to allocate: Available -= Request_i; Allocation_i += Request_i; Need_i -= Request_i; then run Safety Algorithm.`
  },
  {
    id: "guide_bcs302_kmap_cache",
    semester: 3,
    subjectCode: "BCS302",
    subjectTitle: "Digital Design and Computer Organization (DDCO)",
    moduleNumber: 5,
    moduleTitle: "Basic Processing Unit & Memory System",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS302 DDCO (Cache Mapping & Addressing Modes)",
    text: `VTU Exam Reference Note: Cache Memory Mapping & Processor Addressing Modes (BCS302)
1. Cache Mapping Techniques:
   - Direct Mapping: Each block of main memory maps to only one specific cache line: Cache Line j = (Main Memory Block i) mod (Number of Cache Lines).
     Address fields: [ Tag | Line/Index | Word Offset ]. Fast and simple hardware, but suffers from conflict misses (thrashing) if two active blocks map to the same line.
   - Associative (Fully Associative) Mapping: A main memory block can be placed in ANY cache line.
     Address fields: [ Tag | Word Offset ]. Requires parallel content-addressable memory (CAM) comparators for all lines; most flexible but expensive hardware.
   - Set-Associative Mapping (k-way): Cache is divided into v sets, each containing k lines.
     Set number = (Block i) mod v. Address fields: [ Tag | Set Index | Word Offset ]. Combines low conflict misses with reasonable comparator cost.
2. Processor Addressing Modes:
   - Immediate: Operand is explicitly in instruction (e.g., MOV R0, #25).
   - Register: Operand is in CPU register (EA = Ri).
   - Absolute/Direct: Effective Address EA = LOC given in instruction.
   - Indirect: EA = [Ri] or [LOC] (pointer dereference).
   - Index: EA = X + [Ri] (base offset + index register, ideal for arrays).
   - Relative: EA = [PC] + X (used for branch targets).
   - Auto-increment / Auto-decrement: EA = [Ri]; then Ri = Ri + d (or pre-decrement before access, ideal for stack push/pop and loop traversal).`
  },
  {
    id: "guide_bcs304_stacks_trees",
    semester: 3,
    subjectCode: "BCS304",
    subjectTitle: "Data Structures and Applications",
    moduleNumber: 1,
    moduleTitle: "Stacks, Queues, Linked Lists, Trees & Hashing",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS304 Data Structures",
    text: `VTU Exam Reference Note: Infix to Postfix, AVL Trees & Hashing (BCS304)
1. Infix to Postfix Conversion using Stack:
   - Scan tokens left to right. Output operands immediately.
   - Push '(' onto stack. When ')' is encountered, pop and output until '(' is popped.
   - For operators (+, -, *, /, %, ^): while stack top has higher or equal precedence (except right-associative '^'), pop and output; then push current operator.
2. Binary Search Tree (BST) & AVL Rotations:
   - BST Property: For every node N, all keys in left subtree < key(N) < all keys in right subtree. Inorder traversal yields sorted order.
   - AVL Tree: Height-balanced BST where Balance Factor BF(N) = Height(Left) - Height(Right) ∈ {-1, 0, +1}.
   - Four Rotations to restore balance when |BF| == 2:
     * LL Rotation (Single Right Rotation)
     * RR Rotation (Single Left Rotation)
     * LR Rotation (Left-Right Double Rotation)
     * RL Rotation (Right-Left Double Rotation)
3. Hashing & Collision Resolution:
   - Division Hash Function: h(k) = k mod m.
   - Open Addressing: Linear Probing h(k, i) = (h(k) + i) mod m (suffers from primary clustering); Quadratic Probing h(k, i) = (h(k) + c1*i + c2*i^2) mod m; Double Hashing h(k, i) = (h1(k) + i*h2(k)) mod m.
   - Separate Chaining: Each hash table slot points to a linked list of colliding keys.`
  },
  {
    id: "guide_bcs401_algorithms",
    semester: 4,
    subjectCode: "BCS401",
    subjectTitle: "Analysis & Design of Algorithms (ADA)",
    moduleNumber: 4,
    moduleTitle: "Dynamic Programming, Greedy & Asymptotic Notations",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS401 Analysis & Design of Algorithms",
    text: `VTU Exam Reference Note: Asymptotic Notations, Divide & Conquer, Dynamic Programming & Greedy (BCS401)
1. Asymptotic Notations:
   - Big-Oh O(g(n)): Upper bound. t(n) ∈ O(g(n)) iff t(n) <= c * g(n) for all n >= n0 (c > 0).
   - Big-Omega Ω(g(n)): Lower bound. t(n) ∈ Ω(g(n)) iff t(n) >= c * g(n) for all n >= n0.
   - Big-Theta Θ(g(n)): Tight bound. t(n) ∈ Θ(g(n)) iff c2 * g(n) <= t(n) <= c1 * g(n) for all n >= n0.
2. Master Theorem for Divide-and-Conquer Recurrences T(n) = a T(n/b) + f(n) where f(n) ∈ Θ(n^d):
   - If a < b^d, then T(n) ∈ Θ(n^d)
   - If a == b^d, then T(n) ∈ Θ(n^d log n)   [e.g., Merge Sort: a=2, b=2, d=1 => Θ(n log n)]
   - If a > b^d, then T(n) ∈ Θ(n^(log_b a)) [e.g., Strassen's Matrix Multiplication: a=7, b=2, d=2 => Θ(n^2.807)]
3. Dynamic Programming (DP) Key Recurrences:
   - Warshall's Transitive Closure: R(k)[i, j] = R(k-1)[i, j] OR (R(k-1)[i, k] AND R(k-1)[k, j]), Time: Θ(V^3).
   - Floyd's All-Pairs Shortest Path: D(k)[i, j] = min(D(k-1)[i, j], D(k-1)[i, k] + D(k-1)[k, j]), Time: Θ(V^3).
   - 0/1 Knapsack DP: V[i, j] = max(V[i-1, j], v_i + V[i-1, j - w_i]) if j - w_i >= 0, else V[i-1, j]. Time & Space: Θ(nW).
4. Greedy Algorithms:
   - Prim's MST: Grows a single tree by adding the minimum-weight edge connecting a tree vertex to a non-tree vertex. Time: O(E log V).
   - Kruskal's MST: Sorts all edges by weight and adds edges that do not form a cycle using Union-Find Disjoint Sets. Time: O(E log E).
   - Dijkstra's Single-Source Shortest Path: Greedily relaxes edges from the unvisited vertex with minimum distance estimate (requires non-negative edge weights).`
  },
  {
    id: "guide_bcs403_dbms",
    semester: 4,
    subjectCode: "BCS403",
    subjectTitle: "Database Management Systems (DBMS)",
    moduleNumber: 4,
    moduleTitle: "Normalization, Three-Schema Architecture & ACID Transactions",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS403 DBMS (Normalization & Transactions)",
    text: `VTU Exam Reference Note: DBMS Three-Schema Architecture, Normalization & ACID (BCS403)
1. Three-Schema ANSI/SPARC Architecture:
   - External Level (View Level): Individual user views tailored to specific user groups.
   - Conceptual Level: Community view describing entities, data types, relationships, and constraints for the whole database.
   - Internal Level (Physical Level): Physical storage structures, file organization, indexes, and access paths on disk.
   - Logical Data Independence: Capacity to change the conceptual schema without changing external views.
   - Physical Data Independence: Capacity to change the internal schema without having to change the conceptual schema.
2. Database Normalization:
   - 1NF (First Normal Form): Disallows multivalued attributes, composite attributes, and nested relations (all attribute values must be atomic).
   - 2NF (Second Normal Form): In 1NF + every non-prime attribute is fully functionally dependent on the ENTIRE primary key (no partial dependency on a proper subset of candidate key).
   - 3NF (Third Normal Form): In 2NF + no non-prime attribute is transitively dependent on the primary key. Formally, for every non-trivial FD X -> A, either X is a superkey OR A is a prime attribute.
   - BCNF (Boyce-Codd Normal Form): Stricter than 3NF. For every non-trivial FD X -> A, X MUST be a superkey.
3. ACID Properties & Two-Phase Locking (2PL):
   - Atomicity (all or nothing, handled by recovery manager), Consistency (preserves integrity constraints), Isolation (concurrent transactions do not interfere, enforced by concurrency control), Durability (committed changes persist across crashes).
   - Two-Phase Locking (2PL): Guarantees conflict serializability. Growing Phase (transaction acquires locks, cannot release any) and Shrinking Phase (transaction releases locks, cannot acquire any new locks).`
  },
  {
    id: "guide_bcs502_networks",
    semester: 5,
    subjectCode: "BCS502",
    subjectTitle: "Computer Networks",
    moduleNumber: 5,
    moduleTitle: "OSI/TCP-IP, CRC, Routing & TCP Congestion Control",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS502 Computer Networks",
    text: `VTU Exam Reference Note: TCP/IP vs OSI, CRC, Distance Vector vs Link State & TCP Congestion Control (BCS502)
1. Cyclic Redundancy Check (CRC):
   - Given k-bit dataword D(x) and (n-k+1)-bit generator polynomial G(x) of degree r = n-k:
   - Append r zero bits to dataword => D(x) * x^r.
   - Divide by G(x) using Modulo-2 (XOR) division to get r-bit remainder R(x).
   - Transmit codeword C(x) = D(x)*x^r + R(x). Receiver divides received codeword by G(x); remainder 0 means no detected error.
2. Distance Vector Routing (DVR) vs Link State Routing (LSR):
   - DVR (Bellman-Ford, used in RIP): Each node shares its distance vector of all destinations only with its immediate neighbors periodically. Suffers from Count-to-Infinity problem (mitigated via Split Horizon and Poison Reverse).
   - LSR (Dijkstra's Algorithm, used in OSPF): Each node floods Link-State Packets (LSPs) about its direct neighbors to all routers in the area, builds the complete topology graph, and locally runs Dijkstra's shortest-path tree algorithm.
3. TCP 3-Way Handshake & Congestion Control:
   - 3-Way Handshake: (1) Client sends SYN (seq = x); (2) Server responds with SYN+ACK (seq = y, ack = x+1); (3) Client sends ACK (seq = x+1, ack = y+1).
   - TCP Congestion Control Phases (maintains Congestion Window cwnd and Slow-Start Threshold ssthresh):
     * Slow Start: cwnd starts at 1 MSS and doubles every RTT (exponential growth) until cwnd >= ssthresh.
     * Congestion Avoidance: cwnd increases linearly by 1 MSS per RTT (Additive Increase).
     * Congestion Detection: On Timeout => ssthresh = cwnd/2, cwnd = 1 MSS, enter Slow Start. On 3 Duplicate ACKs => Fast Retransmit & Fast Recovery (ssthresh = cwnd/2, cwnd = ssthresh + 3 MSS).`
  },
  {
    id: "guide_bcs503_toc",
    semester: 5,
    subjectCode: "BCS503",
    subjectTitle: "Theory of Computation (TOC)",
    moduleNumber: 2,
    moduleTitle: "Automata, Pumping Lemma, CFG, PDA & Turing Machines",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS503 Theory of Computation",
    text: `VTU Exam Reference Note: DFA/NFA, Pumping Lemma, CNF, PDA & Turing Machines (BCS503)
1. Formal Definitions:
   - DFA / NFA: 5-tuple M = (Q, Σ, δ, q0, F). For DFA: δ: Q × Σ -> Q. For NFA: δ: Q × Σ -> 2^Q.
   - Context-Free Grammar (CFG): 4-tuple G = (V, T, P, S) where productions are A -> α (A ∈ V, α ∈ (V ∪ T)*).
   - Pushdown Automaton (PDA): 7-tuple M = (Q, Σ, Γ, δ, q0, Z0, F) where Γ is stack alphabet and Z0 is start stack symbol.
   - Turing Machine (TM): 7-tuple M = (Q, Σ, Γ, δ, q0, B, F) where δ(q, X) = (p, Y, L/R).
2. Pumping Lemma for Regular Languages:
   - If L is a regular language, there exists a pumping length p >= 1 such that every string w ∈ L with |w| >= p can be divided into w = xyz satisfying:
     (1) |y| >= 1 (y is non-empty), (2) |xy| <= p, and (3) for all i >= 0, xy^i z ∈ L.
   - Used by contradiction to prove L = {a^n b^n | n >= 0}, L = {ww^R}, L = {a^(n^2)} are NOT regular.
3. Chomsky Normal Form (CNF):
   - All productions are of the form A -> BC (two variables) or A -> a (single terminal).
   - Steps to convert CFG to CNF: (1) Eliminate Useless symbols (non-generating & unreachable); (2) Eliminate ε-productions; (3) Eliminate Unit productions (A -> B); (4) Replace terminals in bodies of length >= 2 with variables and break long bodies of >= 3 variables into binary cascades.`
  },
  {
    id: "guide_bcs602_ml",
    semester: 6,
    subjectCode: "BCS602",
    subjectTitle: "Machine Learning",
    moduleNumber: 2,
    moduleTitle: "Concept Learning, ID3 Decision Trees, Backpropagation & Naive Bayes",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS602 Machine Learning",
    text: `VTU Exam Reference Note: Find-S, Candidate Elimination, ID3 Decision Trees & Backpropagation (BCS602)
1. Find-S and Candidate Elimination (Module 1):
   - Find-S starts with the most specific hypothesis h = <∅, ∅, ..., ∅> and generalizes it only on POSITIVE training examples (ignores negative examples).
   - Candidate Elimination maintains the Version Space bounded by Specific boundary S and General boundary G:
     * On Positive example d: Remove from G any hypothesis inconsistent with d; generalize minimal hypotheses in S to cover d.
     * On Negative example d: Remove from S any hypothesis covering d; specialize minimal hypotheses in G so they do not cover d.
2. ID3 Decision Tree Learning (Module 2):
   - Entropy of a dataset S with c classes: Entropy(S) = - Σ (p_i * log2(p_i)). For binary classification: -p(+)log2 p(+) - p(-)log2 p(-).
   - Information Gain of attribute A: Gain(S, A) = Entropy(S) - Σ_{v ∈ Values(A)} (|S_v| / |S|) * Entropy(S_v).
   - ID3 selects the attribute with the highest Information Gain as the decision node at each step.
3. Multilayer Perceptron (MLP) & Backpropagation (Module 3):
   - Forward Pass: Compute net input and sigmoid output o_k = 1 / (1 + e^(-net_k)).
   - Backward Pass (Error Terms):
     * Output unit k: δ_k = o_k * (1 - o_k) * (t_k - o_k)
     * Hidden unit h: δ_h = o_h * (1 - o_h) * Σ_{k ∈ outputs} (w_{kh} * δ_k)
   - Weight Update: w_{ji} <- w_{ji} + Δw_{ji}, where Δw_{ji} = η * δ_j * x_{ji} (with optional momentum α * Δw_{ji}(n-1)).`
  },
  {
    id: "guide_bcs701_crypto",
    semester: 7,
    subjectCode: "BCS701",
    subjectTitle: "Cryptography and Network Security",
    moduleNumber: 2,
    moduleTitle: "DES, AES, RSA & Diffie-Hellman Key Exchange",
    sourceType: "builtin_notes",
    sourceName: "VTU Exam Notes — BCS701 Cryptography & Network Security",
    text: `VTU Exam Reference Note: AES Transformations, RSA Algorithm & Diffie-Hellman (BCS701)
1. Advanced Encryption Standard (AES - Rijndael):
   - Block size: 128 bits (4x4 byte State matrix). Key sizes: 128 bits (10 rounds), 192 bits (12 rounds), 256 bits (14 rounds).
   - Four Round Transformations:
     1) SubBytes: Non-linear byte-by-byte substitution using a 16x16 S-Box in GF(2^8).
     2) ShiftRows: Cyclic left shift of rows 0, 1, 2, 3 by 0, 1, 2, 3 bytes respectively.
     3) MixColumns: Matrix multiplication of each column over GF(2^8) (omitted in the final round).
     4) AddRoundKey: Bitwise XOR of the 128-bit state matrix with the 128-bit round key.
2. RSA Public-Key Cryptosystem:
   - Key Generation:
     1) Select two large distinct primes p and q.
     2) Compute n = p * q and Euler's totient φ(n) = (p - 1)(q - 1).
     3) Choose public exponent e such that 1 < e < φ(n) and gcd(e, φ(n)) = 1.
     4) Compute private key d = e^(-1) mod φ(n) (i.e., d * e ≡ 1 mod φ(n)).
     5) Public Key PU = {e, n}; Private Key PR = {d, n}.
   - Encryption of plaintext M < n: Ciphertext C = M^e mod n.
   - Decryption of ciphertext C: Plaintext M = C^d mod n.
3. Diffie-Hellman Key Exchange:
   - Public parameters: Prime number q and primitive root α of q (α < q).
   - User A selects private X_A < q, computes public Y_A = α^(X_A) mod q.
   - User B selects private X_B < q, computes public Y_B = α^(X_B) mod q.
   - Shared Secret Key: K = (Y_B)^(X_A) mod q = (Y_A)^(X_B) mod q = α^(X_A * X_B) mod q.`
  }
];
