/**
 * Sample Questions Dataset for ExamPrepAI
 * College-level Computer Science multiple choice questions across core subjects:
 * - Java
 * - DSA (Data Structures & Algorithms)
 * - DBMS (Database Management Systems)
 * - Operating Systems
 */

const sampleQuestions = {
  Java: [
    {
      id: "java-1",
      question: "What is the difference between the '==' operator and the '.equals()' method when comparing two String objects in Java?",
      options: [
        "A) '==' compares memory addresses (references), while '.equals()' compares actual string character values.",
        "B) '==' compares actual string content, while '.equals()' compares reference addresses.",
        "C) Both compare string content, but '.equals()' is case-insensitive.",
        "D) There is no difference; both are interchangeable for Strings."
      ],
      correctAnswer: "A",
      explanation: "In Java, the '==' operator checks reference equality (whether both references point to the exact same object in memory), whereas the 'equals()' method in the String class is overridden to compare character sequence equality (content value)."
    },
    {
      id: "java-2",
      question: "In Java 8 and later, what data structure does a HashMap bucket transform into when the number of colliding elements exceeds the TREEIFY_THRESHOLD (default: 8)?",
      options: [
        "A) Doubly Linked List",
        "B) Balanced Red-Black Tree",
        "C) Min-Heap",
        "D) Skip List"
      ],
      correctAnswer: "B",
      explanation: "To prevent worst-case O(n) lookup times caused by excessive hash collisions, Java 8 converts a bucket's linked list into a balanced Red-Black Tree (TreeNode) when the bucket length reaches 8 and the table capacity is at least 64, improving lookup to O(log n)."
    },
    {
      id: "java-3",
      question: "Which of the following statements about memory allocation in the JVM is correct?",
      options: [
        "A) Object instances and their primitive instance fields are allocated on the Stack.",
        "B) Local variables and method call stack frames are stored on the Stack, while objects reside on the Heap.",
        "C) The Heap is private to each thread and local variables reside on the global Heap.",
        "D) String literals in the String Constant Pool are allocated strictly on the CPU register."
      ],
      correctAnswer: "B",
      explanation: "In Java, each thread has its own Stack that stores local primitive variables and references to objects for active method invocations. All object instances (and their fields) are allocated on the shared Heap memory managed by the Garbage Collector."
    },
    {
      id: "java-4",
      question: "When overriding a method in a subclass in Java, what restriction applies to checked exceptions declared by the overriding method?",
      options: [
        "A) The overriding method cannot declare any checked exceptions at all.",
        "B) The overriding method can throw broader checked exceptions than the superclass method.",
        "C) The overriding method cannot declare broader or new checked exceptions not declared by the superclass method.",
        "D) Exception specifications are completely ignored by the compiler during method overriding."
      ],
      correctAnswer: "C",
      explanation: "According to Java's method overriding rules, an overriding subclass method can throw fewer or narrower (subclass) checked exceptions, or no exceptions at all, but it cannot declare new or broader checked exceptions than the overridden method in the superclass."
    },
    {
      id: "java-5",
      question: "What is the primary effect of marking a field as 'volatile' in Java?",
      options: [
        "A) It provides atomic updates for compound operations like count++.",
        "B) It prevents other threads from reading the variable until a lock is released.",
        "C) It guarantees memory visibility by ensuring reads/writes go directly to main memory rather than thread CPU caches.",
        "D) It serializes the field so it can be written to disk automatically."
      ],
      correctAnswer: "C",
      explanation: "The 'volatile' keyword ensures that modifications made by one thread to a variable are immediately visible to all other threads by establishing a happens-before relationship and bypassing thread-local CPU caches. It does not, however, guarantee atomicity for non-atomic compound operations like incrementing."
    },
    {
      id: "java-6",
      question: "Under which circumstance will the code inside a 'finally' block NOT execute?",
      options: [
        "A) When an unhandled NullPointerException is thrown inside the try block.",
        "B) When a return statement is executed within the try block.",
        "C) When System.exit(0) is called within the try block.",
        "D) When an OutOfMemoryError is caught by a catch block."
      ],
      correctAnswer: "C",
      explanation: "The 'finally' block almost always executes, even when exceptions are thrown or return statements are reached. However, calling System.exit(0) immediately terminates the Java Virtual Machine process, preventing the finally block from executing."
    },
    {
      id: "java-7",
      question: "What is Generic Type Erasure in Java?",
      options: [
        "A) A runtime feature that converts all objects into primitive types for performance.",
        "B) A compile-time process where generic type parameters are replaced with their bounds or Object, and type casts are inserted.",
        "C) A garbage collection phase that deletes unused generic classes from the JVM.",
        "D) An IDE optimization that removes unused generic import statements."
      ],
      correctAnswer: "B",
      explanation: "Type Erasure was introduced in Java 5 to maintain backward compatibility with older pre-generic bytecode. The compiler replaces generic type parameters with their upper bounds (or Object if unbounded), inserts necessary casts, and generates bridge methods, removing type arguments from runtime bytecode."
    },
    {
      id: "java-8",
      question: "What is the contract between 'hashCode()' and 'equals()' in Java?",
      options: [
        "A) If two objects have the same hashCode(), they must be equal according to equals().",
        "B) If two objects are equal according to equals(), they must have the same hashCode().",
        "C) Distinct objects must always have distinct hash codes.",
        "D) Overriding equals() never requires overriding hashCode()."
      ],
      correctAnswer: "B",
      explanation: "The Java hashCode contract specifies that if two objects are equal according to the equals() method, calling hashCode() on each object must produce the same integer result. The inverse is not required: two unequal objects can produce the same hash code (a hash collision)."
    },
    {
      id: "java-9",
      question: "Why is the String class in Java declared 'final' and designed to be immutable?",
      options: [
        "A) To enable String interning (pooling), guarantee thread safety without synchronization, and prevent security vulnerabilities in class loading.",
        "B) Because Java does not support variable-length objects on the Heap.",
        "C) To prevent the garbage collector from reclaiming string objects.",
        "D) To allow Strings to be converted to primitive integers at runtime."
      ],
      correctAnswer: "A",
      explanation: "Immutability allows String pooling (saving heap memory), guarantees thread safety across concurrent threads without locking, and protects sensitive operations such as network connections and dynamic class loading where strings are passed as parameters."
    },
    {
      id: "java-10",
      question: "How does Java resolve multiple interface inheritance when two interfaces contain a default method with the identical signature?",
      options: [
        "A) The compiler randomly chooses the first imported interface.",
        "B) The compiler issues an ambiguity compilation error, requiring the implementing class to explicitly override the method.",
        "C) Both methods are executed sequentially at runtime.",
        "D) Default methods cannot share the same signature across interfaces."
      ],
      correctAnswer: "B",
      explanation: "When a class implements two interfaces that provide the exact same default method signature, the compiler throws a conflict error. The class must resolve the ambiguity by overriding the method and optionally invoking InterfaceName.super.methodName()."
    }
  ],

  DSA: [
    {
      id: "dsa-1",
      question: "What is the worst-case time complexity of standard QuickSort and how can it be avoided?",
      options: [
        "A) O(n log n); by using recursion.",
        "B) O(n^2); by choosing a pivot using randomized pivot selection or the Median-of-Medians strategy.",
        "C) O(n); by sorting the array before pivoting.",
        "D) O(2^n); by utilizing an auxiliary stack."
      ],
      correctAnswer: "B",
      explanation: "Standard QuickSort degrades to O(n^2) worst-case when the chosen pivot is consistently the smallest or largest element (such as when already sorted). Selecting pivots randomly or using median-of-three/median-of-medians avoids this pathological behavior, retaining average O(n log n) performance."
    },
    {
      id: "dsa-2",
      question: "What is the time and auxiliary space complexity of Floyd's Cycle Detection Algorithm (Tortoise and Hare) on a linked list?",
      options: [
        "A) O(n) time and O(n) space",
        "B) O(n log n) time and O(1) space",
        "C) O(n) time and O(1) space",
        "D) O(n^2) time and O(n) space"
      ],
      correctAnswer: "C",
      explanation: "Floyd's algorithm uses two pointers moving at different speeds (slow moves 1 step, fast moves 2 steps). If a loop exists, they will meet in at most O(n) steps using only O(1) auxiliary pointer variables without needing a hash set."
    },
    {
      id: "dsa-3",
      question: "Why cannot Dijkstra's algorithm correctly compute single-source shortest paths on graphs with negative edge weights?",
      options: [
        "A) Dijkstra's algorithm uses BFS which only works on unweighted trees.",
        "B) Dijkstra greedily marks visited nodes as final; a negative edge discovered later could provide a shorter path to an already processed node.",
        "C) Priority queues cannot store negative numbers.",
        "D) Dijkstra's algorithm terminates only when all edges are positive prime numbers."
      ],
      correctAnswer: "B",
      explanation: "Dijkstra's greedy paradigm assumes that once a vertex distance is finalized (extracted from the priority queue), no shorter path to that vertex can be found. Negative edges violate this invariant. Graphs with negative weights require the Bellman-Ford algorithm."
    },
    {
      id: "dsa-4",
      question: "In a binary min-heap with n elements represented as an array, what is the time complexity to insert a new element and what index is the parent of node i (0-indexed)?",
      options: [
        "A) O(1) time; parent is (i * 2) + 1",
        "B) O(log n) time; parent is Math.floor((i - 1) / 2)",
        "C) O(n) time; parent is i / 2",
        "D) O(log n) time; parent is (i + 1) / 2"
      ],
      correctAnswer: "B",
      explanation: "Inserting into a binary heap involves placing the element at the next available leaf position and 'bubbling up' (heapifying up) along the height of the tree in O(log n) time. In a 0-indexed array, the parent of node i is Math.floor((i - 1) / 2)."
    },
    {
      id: "dsa-5",
      question: "What is the time complexity of solving the 0/1 Knapsack Problem with 'n' items and knapsack capacity 'W' using Dynamic Programming?",
      options: [
        "A) O(n * log W)",
        "B) O(n * W) pseudo-polynomial time",
        "C) O(2^n) polynomial time",
        "D) O(W^2)"
      ],
      correctAnswer: "B",
      explanation: "The standard DP table for 0/1 Knapsack has dimensions (n + 1) x (W + 1), where each cell takes O(1) time to compute, yielding O(n * W) time complexity. This is pseudo-polynomial because W represents a numerical value rather than the length of the input."
    },
    {
      id: "dsa-6",
      question: "Which data structure is primarily utilized to convert an arithmetic expression from Infix to Postfix notation?",
      options: [
        "A) Queue",
        "B) Stack",
        "C) Binary Search Tree",
        "D) Disjoint Set (Union-Find)"
      ],
      correctAnswer: "B",
      explanation: "Dijkstra's Shunting-yard algorithm uses a Stack to buffer operators and parentheses according to their precedence and associativity while streaming operands directly to the postfix output."
    },
    {
      id: "dsa-7",
      question: "What is the fundamental difference between an AVL Tree and a Red-Black Tree?",
      options: [
        "A) AVL trees are strictly more balanced with balance factor difference <= 1, making lookups faster, while Red-Black trees require fewer rotations during insertions/deletions.",
        "B) Red-Black trees are strictly more balanced, making lookups faster than AVL trees.",
        "C) AVL trees do not support binary search properties.",
        "D) Red-Black trees only store even integers."
      ],
      correctAnswer: "A",
      explanation: "AVL trees enforce that the height difference between left and right subtrees never exceeds 1, giving shallower trees and faster O(log n) lookups. Red-Black trees relax balance constraints (path to furthest leaf is at most twice the nearest leaf), requiring fewer rebalancing rotations during insertions and deletions."
    },
    {
      id: "dsa-8",
      question: "What graph condition is required for a Topological Sort to exist?",
      options: [
        "A) Undirected and Bipartite graph",
        "B) Directed Acyclic Graph (DAG)",
        "C) Strongly Connected Tournament Graph",
        "D) Complete Weighted Graph"
      ],
      correctAnswer: "B",
      explanation: "Topological sorting linearly orders vertices such that for every directed edge u -> v, u appears before v. If the graph contains a cycle (directed cycle), no linear ordering can satisfy this condition; thus it only exists for Directed Acyclic Graphs (DAGs)."
    },
    {
      id: "dsa-9",
      question: "In Kruskal's algorithm for finding a Minimum Spanning Tree (MST), which data structure is used to detect and prevent cycles efficiently?",
      options: [
        "A) Priority Queue with Fibonacci Heap",
        "B) Disjoint Set Union (Union-Find) with path compression",
        "C) Fenwick Tree (Binary Indexed Tree)",
        "D) Suffix Automaton"
      ],
      correctAnswer: "B",
      explanation: "Kruskal's algorithm sorts edges by weight and greedily includes them in the MST if their endpoints belong to different connected components. Disjoint Set Union (DSU) with union-by-rank and path compression checks and merges components in near O(1) amortized time."
    },
    {
      id: "dsa-10",
      question: "What is the average and worst-case time complexity of searching for an element in a Hash Table with separate chaining?",
      options: [
        "A) Average O(1), Worst O(n)",
        "B) Average O(log n), Worst O(log n)",
        "C) Average O(1), Worst O(1)",
        "D) Average O(n), Worst O(n^2)"
      ],
      correctAnswer: "A",
      explanation: "Assuming a uniform hashing distribution, the average chain length is proportional to the constant load factor, yielding O(1) lookup. In the worst case, all keys hash to the identical bucket, resulting in a linear search of O(n)."
    }
  ],

  DBMS: [
    {
      id: "dbms-1",
      question: "Which ACID property guarantees that once a transaction has committed, its changes survive even across a sudden system crash or power outage?",
      options: [
        "A) Atomicity",
        "B) Consistency",
        "C) Isolation",
        "D) Durability"
      ],
      correctAnswer: "D",
      explanation: "Durability guarantees that once a database transaction commits, its recorded modifications persist permanently in non-volatile storage (such as disk write-ahead logs or data files), even in the event of an OS crash or power failure."
    },
    {
      id: "dbms-2",
      question: "In relational database normalization, what additional requirement elevates a relation from Third Normal Form (3NF) to Boyce-Codd Normal Form (BCNF)?",
      options: [
        "A) Eliminating all multi-valued dependencies.",
        "B) For every functional dependency X -> Y, X must be a super key.",
        "C) Removing partial dependencies on candidate keys.",
        "D) Storing all attributes as variable-length text strings."
      ],
      correctAnswer: "B",
      explanation: "A relation is in BCNF if and only if for every non-trivial functional dependency X -> Y, the determinant X is a super key. 3NF allows Y to be a prime attribute even if X is not a super key; BCNF eliminates this exception to remove remaining redundancies."
    },
    {
      id: "dbms-3",
      question: "Why do relational database management systems predominantly use B+ Trees rather than standard Binary Search Trees for disk-based indexing?",
      options: [
        "A) B+ Trees have a high branching factor (fan-out), which drastically minimizes costly disk I/O operations.",
        "B) B+ Trees consume less RAM than binary search trees.",
        "C) Binary search trees cannot store alphabetical string keys.",
        "D) B+ Trees do not require locking during concurrent transactions."
      ],
      correctAnswer: "A",
      explanation: "Disk access is thousands of times slower than RAM. B+ Trees have very large node capacities (high fan-out), keeping tree depth low (often 3-4 levels for millions of records), meaning fewer disk page reads are needed. Furthermore, leaf nodes are linked in a linked list for rapid range scans."
    },
    {
      id: "dbms-4",
      question: "What is a 'Dirty Read' anomaly in database transaction isolation levels?",
      options: [
        "A) A transaction reads data that has been modified by an uncommitted concurrent transaction that might later roll back.",
        "B) A transaction reads two different values for the same row during repeated reads within the same transaction.",
        "C) A transaction encounters new phantom rows added by another committed transaction.",
        "D) A query fails to read disk pages due to dirty sector corruption."
      ],
      correctAnswer: "A",
      explanation: "A dirty read occurs at the READ UNCOMMITTED isolation level when Transaction A reads modifications made by Transaction B before Transaction B commits. If Transaction B rolls back, Transaction A operated on invalid data."
    },
    {
      id: "dbms-5",
      question: "What is the primary operational difference between a Clustered Index and a Non-Clustered Index in SQL databases?",
      options: [
        "A) A table can have multiple clustered indexes, but only one non-clustered index.",
        "B) A clustered index determines the physical storage order of table data rows on disk, so there can be only one per table.",
        "C) Non-clustered indexes store the entire row at leaf nodes, whereas clustered indexes only store pointers.",
        "D) Clustered indexes can only be applied to foreign key columns."
      ],
      correctAnswer: "B",
      explanation: "A clustered index defines the actual physical ordering of rows within the data pages on disk. Because physical data can only be sorted in one order, a table can only possess one clustered index (usually on the PRIMARY KEY). Non-clustered indexes are secondary structures storing key values and row locators."
    },
    {
      id: "dbms-6",
      question: "In the Two-Phase Locking (2PL) protocol, what rule governs lock acquisition and release during transaction execution?",
      options: [
        "A) All shared locks must be acquired before any exclusive locks.",
        "B) A transaction enters an expansion/growing phase where locks may be acquired but not released, followed by a shrinking phase where locks may be released but none acquired.",
        "C) Transactions must release locks after every single SELECT statement.",
        "D) Locks can only be held for a maximum of 2 seconds."
      ],
      correctAnswer: "B",
      explanation: "2PL guarantees conflict serializability by dividing a transaction into two phases: the Growing Phase (locks are acquired, none released) and the Shrinking Phase (locks are released, none acquired). Once a transaction releases any lock, it can never acquire another."
    },
    {
      id: "dbms-7",
      question: "What is the difference between a SQL LEFT OUTER JOIN and an INNER JOIN?",
      options: [
        "A) INNER JOIN returns only matching rows from both tables; LEFT OUTER JOIN returns all matching rows plus unmatched rows from the left table with NULL values for right table columns.",
        "B) LEFT OUTER JOIN returns only unmatched records from both tables.",
        "C) INNER JOIN includes NULL values for missing left table rows.",
        "D) There is no functional difference; they are syntactic aliases."
      ],
      correctAnswer: "A",
      explanation: "An INNER JOIN filters out any rows that do not satisfy the join predicate in both tables. A LEFT OUTER JOIN preserves all records from the left table; if no corresponding match exists in the right table, right-side columns are filled with NULLs."
    },
    {
      id: "dbms-8",
      question: "In timestamp-based deadlock prevention, how does the 'Wait-Die' scheme decide when Transaction T1 requests a lock held by Transaction T2?",
      options: [
        "A) If T1 is older than T2, T1 is allowed to wait; if T1 is younger than T2, T1 dies (is rolled back).",
        "B) If T1 is older than T2, T1 kills T2 immediately; if younger, T1 waits.",
        "C) The transaction with the higher numerical ID is always aborted.",
        "D) Both transactions are terminated and restarted with new priorities."
      ],
      correctAnswer: "A",
      explanation: "Wait-Die is a non-preemptive deadlock prevention technique based on timestamps (smaller timestamp = older transaction). An older transaction requesting a lock held by a younger one is permitted to wait. If a younger transaction requests a lock held by an older one, the younger transaction dies and restarts."
    },
    {
      id: "dbms-9",
      question: "What distinguishes a Materialized View from a standard Virtual View in a relational DBMS?",
      options: [
        "A) Virtual views are stored physically as persistent tables on disk, while materialized views are executed in RAM dynamically.",
        "B) Materialized views store precomputed query results physically on disk and require refreshing, whereas standard views are saved SQL queries executed upon invocation.",
        "C) Materialized views can only query a single table without joins.",
        "D) Virtual views support transactions, but materialized views do not."
      ],
      correctAnswer: "B",
      explanation: "A standard view is merely a stored query definition that is re-executed dynamically whenever queried. A Materialized View computes and physically stores the query result set on disk, speeding up complex aggregate or join queries at the cost of storage and synchronization overhead."
    },
    {
      id: "dbms-10",
      question: "What action does the 'ON DELETE CASCADE' referential integrity constraint enforce?",
      options: [
        "A) Prevents deletion of any parent record if matching child records exist.",
        "B) Sets the child foreign key column to NULL when the referenced parent record is deleted.",
        "C) Automatically deletes all matching child rows in the referencing table when the referenced parent row is deleted.",
        "D) Creates an archive table containing copies of all deleted rows."
      ],
      correctAnswer: "C",
      explanation: "ON DELETE CASCADE ensures referential integrity by automatically removing all child records in dependent tables whenever the corresponding parent row in the referenced table is deleted, preventing orphaned child records."
    }
  ],

  "Operating Systems": [
    {
      id: "os-1",
      question: "What resource is typically shared between threads belonging to the same process?",
      options: [
        "A) CPU registers and Program Counter",
        "B) Thread Execution Stack",
        "C) Virtual Address Space, Code Segment, Data Segment, and Open File Descriptors",
        "D) Thread Local Storage (TLS)"
      ],
      correctAnswer: "C",
      explanation: "Threads within the same process share the text (code) segment, data segment, heap memory, and OS resources like open file descriptors. However, each thread maintains its own private Program Counter, register set, and stack."
    },
    {
      id: "os-2",
      question: "What is Belady's Anomaly in operating system memory management?",
      options: [
        "A) Increasing the number of allocated page frames causes an increase in the number of page faults under the FIFO replacement algorithm.",
        "B) An LRU page replacement algorithm causing deadlock under high memory pressure.",
        "C) Thrashing caused when page size is equal to physical frame size.",
        "D) System calls failing when user memory exceeds kernel space."
      ],
      correctAnswer: "A",
      explanation: "Belady's Anomaly describes the counter-intuitive phenomenon where allocating more physical page frames to a process actually increases the total number of page faults. It occurs in certain non-stack page replacement algorithms such as First-In, First-Out (FIFO)."
    },
    {
      id: "os-3",
      question: "Which of the following is NOT one of the four necessary Coffman conditions required for a system Deadlock to occur?",
      options: [
        "A) Mutual Exclusion",
        "B) Hold and Wait",
        "C) No Preemption",
        "D) Exponential Backoff"
      ],
      correctAnswer: "D",
      explanation: "The four Coffman conditions necessary and sufficient for deadlock are: 1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, and 4. Circular Wait. Exponential backoff is a congestion control/retry technique, not a deadlock condition."
    },
    {
      id: "os-4",
      question: "In Unix-like systems, what value does the fork() system call return to the parent process upon successful creation of a child process?",
      options: [
        "A) It returns 0 to the parent process.",
        "B) It returns the Process ID (PID) of the newly created child process to the parent.",
        "C) It returns -1 to both parent and child.",
        "D) It returns the parent's own PID to the parent."
      ],
      correctAnswer: "B",
      explanation: "fork() creates an exact duplicate process. To distinguish between parent and child, fork() returns 0 to the child process and returns the PID of the newly created child to the parent process (or -1 if process creation failed)."
    },
    {
      id: "os-5",
      question: "What happens during CPU scheduling if the Time Quantum in a Round Robin (RR) algorithm is set excessively large?",
      options: [
        "A) Context switching overhead explodes, rendering the CPU useless.",
        "B) The Round Robin algorithm degenerates into First-Come, First-Served (FCFS) scheduling.",
        "C) The algorithm becomes Shortest Job Next (SJN).",
        "D) Deadlock occurs among interactive processes."
      ],
      correctAnswer: "B",
      explanation: "If the time quantum in Round Robin is larger than the longest CPU burst of any process in the ready queue, every process completes its CPU burst without being preempted. Consequently, the scheduling order collapses into standard First-Come, First-Served (FCFS)."
    },
    {
      id: "os-6",
      question: "What is the primary difference between a Binary Semaphore and a Mutex lock?",
      options: [
        "A) A Mutex has an ownership concept: only the thread that acquired the mutex can unlock it; a semaphore can be signaled/unlocked by any thread.",
        "B) A Binary Semaphore can take values from 0 to 100, while a Mutex can only be 0 or 1.",
        "C) A Mutex is implemented purely in user-space without kernel system calls.",
        "D) Semaphores prevent priority inversion automatically, while mutexes cannot."
      ],
      correctAnswer: "A",
      explanation: "While both can restrict access to a resource to one thread at a time, a Mutex possesses ownership: only the thread that locked it is permitted to unlock it. A Semaphore is a signaling mechanism without ownership, meaning Thread A can wait on it while Thread B signals (posts) it."
    },
    {
      id: "os-7",
      question: "What is 'Thrashing' in virtual memory systems and what is its primary cause?",
      options: [
        "A) Excessive CPU overclocking causing hardware thermal throttling.",
        "B) A state where the CPU spends more time swapping pages in and out of disk than executing instructions, caused by insufficient physical memory for active processes' working sets.",
        "C) Fragmentation in the file system resulting from irregular block allocation.",
        "D) A race condition where multiple threads corrupt the translation lookaside buffer."
      ],
      correctAnswer: "B",
      explanation: "Thrashing occurs when the sum of the working sets of all active processes exceeds available physical RAM. The OS continuously experiences page faults, keeping disk I/O saturated while CPU utilization plummets close to zero."
    },
    {
      id: "os-8",
      question: "What is the role of the Translation Lookaside Buffer (TLB) in virtual memory management?",
      options: [
        "A) It is a high-speed hardware cache that stores recent virtual-to-physical page table translations to avoid multi-level page table memory lookups.",
        "B) It buffers dirty disk blocks before writing them to persistent storage.",
        "C) It stores process control blocks for ready-to-run processes.",
        "D) It translates machine code into micro-operations for superscalar CPUs."
      ],
      correctAnswer: "A",
      explanation: "Without a TLB, every memory access requires extra memory lookups just to traverse multi-level page tables to find physical addresses. The TLB is an associative hardware cache that resolves virtual page numbers to physical frame numbers in a single clock cycle on a TLB hit."
    },
    {
      id: "os-9",
      question: "How does the SCAN (Elevator) disk scheduling algorithm service pending I/O track requests?",
      options: [
        "A) It services requests purely in the order they arrived.",
        "B) The disk arm moves in one direction servicing requests until it hits the end of the disk, then reverses direction servicing requests on the way back.",
        "C) It always jumps to the track closest to the spindle center.",
        "D) It services the request with the largest transfer block size first."
      ],
      correctAnswer: "B",
      explanation: "SCAN operates like a commercial building elevator: the disk head moves continuously in one direction across cylinders, servicing any pending requests along the way, until it reaches the edge of the disk, at which point it reverses direction and services requests on the return sweep."
    },
    {
      id: "os-10",
      question: "In Peterson's Algorithm for mutual exclusion between two processes, which two variables are used to prevent race conditions in the critical section?",
      options: [
        "A) A boolean array 'flag[2]' indicating interest and an integer variable 'turn' indicating priority.",
        "B) A single 64-bit integer counter and a mutex pointer.",
        "C) Two kernel semaphores initialized to 1.",
        "D) A spinlock and an interrupt mask bit."
      ],
      correctAnswer: "A",
      explanation: "Peterson's Algorithm uses 'flag[i] = true' to declare that process i intends to enter the critical section, and sets 'turn = j' to courteously yield turn to the other process. The waiting loop while (flag[j] && turn == j) rigorously satisfies mutual exclusion, progress, and bounded waiting."
    }
  ]
};

module.exports = sampleQuestions;
