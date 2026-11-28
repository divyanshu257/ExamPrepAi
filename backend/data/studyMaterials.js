/**
 * Comprehensive Study Material & Revision Notes Repository
 * Detailed, high-yield academic study notes for Computer Science & Engineering topics.
 */

const studyMaterials = {
  // ==========================================
  // DATA STRUCTURES & ALGORITHMS (DSA)
  // ==========================================
  "Dynamic Programming": {
    overview: "Dynamic Programming (DP) is an algorithmic paradigm that solves complex problems by breaking them down into simpler subproblems, solving each subproblem once, and storing their solutions using a memory-based data structure (memoization or tabulation).",
    keyConcepts: [
      "Optimal Substructure: An optimal solution to the problem contains within it optimal solutions to subproblems.",
      "Overlapping Subproblems: The problem can be broken down into subproblems which are reused several times.",
      "Top-Down with Memoization: Recursive approach that caches return values in an array or hash map.",
      "Bottom-Up with Tabulation: Iterative approach solving smaller subproblems first and filling a table sequentially."
    ],
    formulasAndRules: [
      "Standard 1D DP recurrence: DP[i] = DP[i-1] + DP[i-2] (Fibonacci / Climbing Stairs)",
      "0/1 Knapsack recurrence: DP[i][w] = max(DP[i-1][w], DP[i-1][w - wt[i-1]] + val[i-1])",
      "Longest Common Subsequence (LCS): If s1[i]==s2[j] -> 1 + DP[i-1][j-1], else max(DP[i-1][j], DP[i][j-1])",
      "Time Complexity: Typically O(N * M) states; Space Complexity: O(N * M) reducible to O(M) with space optimization."
    ],
    codeExample: `// 0/1 Knapsack Bottom-Up Tabulation in Java
int knapsack(int W, int[] wt, int[] val, int n) {
    int[][] dp = new int[n + 1][W + 1];
    for (int i = 1; i <= n; i++) {
        for (int w = 1; w <= W; w++) {
            if (wt[i - 1] <= w) {
                dp[i][w] = Math.max(val[i - 1] + dp[i - 1][w - wt[i - 1]], dp[i - 1][w]);
            } else {
                dp[i][w] = dp[i - 1][w];
            }
        }
    }
    return dp[n][W];
}`,
    examTips: [
      "Always identify the 'state' variables (index, remaining capacity, current sum) first before writing code.",
      "Watch out for off-by-one errors in table indexing when setting base conditions.",
      "In college exams, always state the recurrence relation explicitly before presenting the pseudo-code or table."
    ],
    summary: "Identify overlapping subproblems, define clear state representations, establish base conditions, write the state-transition equation, and consider space optimization using previous row/rolling variables."
  },

  "Binary Trees and BST": {
    overview: "A Binary Tree is a hierarchical non-linear data structure where each node has at most two children (left and right). A Binary Search Tree (BST) maintains the ordered invariant: for every node, left child < node < right child.",
    keyConcepts: [
      "Tree Traversals: Inorder (Left, Root, Right), Preorder (Root, Left, Right), Postorder (Left, Right, Root), and Level-order (BFS via Queue).",
      "BST Property: Inorder traversal of any valid BST yields nodes in strictly sorted non-decreasing order.",
      "Height & Depth: Max distance from root to leaf node. Balanced tree height is O(log N); degenerate tree height is O(N).",
      "Self-Balancing Trees: AVL Trees (balance factor -1, 0, +1 via rotations) and Red-Black Trees (used in Java TreeMap/TreeSet)."
    ],
    formulasAndRules: [
      "Max nodes at level L (root level 0) = 2^L",
      "Max nodes in a binary tree of height H = 2^(H+1) - 1",
      "Search/Insert in balanced BST: O(log N) average, O(N) worst-case if skewed",
      "Inorder predecessor: Largest element in left subtree; Inorder successor: Smallest element in right subtree."
    ],
    codeExample: `// Inorder Traversal & BST Search
boolean searchBST(TreeNode root, int target) {
    if (root == null) return false;
    if (root.val == target) return true;
    if (target < root.val) return searchBST(root.left, target);
    return searchBST(root.right, target);
}`,
    examTips: [
      "Remember: Inorder traversal of a BST is ALWAYS sorted. Use this property for range-queries and checking BST validity.",
      "For deleting a node with 2 children in a BST, replace the node value with either its inorder successor or predecessor.",
      "AVL rotations: LL -> Right Rotate, RR -> Left Rotate, LR -> Left-Right Rotate, RL -> Right-Left Rotate."
    ],
    summary: "Understand standard traversals, depth/height calculations, BST search/insert/delete operations, and balancing rotations."
  },

  "Graph Algorithms": {
    overview: "A graph consists of vertices (nodes) and edges (connections). Graphs can be directed, undirected, weighted, or unweighted, and are typically represented using Adjacency Matrices or Adjacency Lists.",
    keyConcepts: [
      "Breadth-First Search (BFS): Uses a Queue; explores neighbor by neighbor; finds shortest paths in unweighted graphs.",
      "Depth-First Search (DFS): Uses recursion/Stack; explores as deep as possible before backtracking; useful for cycle detection & topological sort.",
      "Dijkstra's Algorithm: Greedy algorithm for single-source shortest path with non-negative edge weights using a Priority Queue / Min-Heap.",
      "Minimum Spanning Tree (MST): Kruskal's (Greedy + Disjoint Set / Union-Find) and Prim's (Greedy + Min-Heap)."
    ],
    formulasAndRules: [
      "BFS/DFS Time Complexity: O(V + E) using adjacency lists; O(V^2) with adjacency matrix.",
      "Dijkstra Time Complexity: O((V + E) log V) with binary heap.",
      "Kruskal's Algorithm: O(E log E) or O(E log V) dominated by sorting edge weights.",
      "Bellman-Ford: O(V * E); handles negative edge weights and detects negative weight cycles."
    ],
    codeExample: `// Dijkstra's Algorithm Concept
PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]); // [node, dist]
dist[src] = 0;
pq.offer(new int[]{src, 0});
while (!pq.isEmpty()) {
    int[] curr = pq.poll();
    int u = curr[0], d = curr[1];
    if (d > dist[u]) continue;
    for (Edge edge : adj[u]) {
        if (dist[u] + edge.weight < dist[edge.v]) {
            dist[edge.v] = dist[u] + edge.weight;
            pq.offer(new int[]{edge.v, dist[edge.v]});
        }
    }
}`,
    examTips: [
      "Dijkstra does NOT work correctly with negative edge weights. Always use Bellman-Ford for negative weights.",
      "Topological Sorting is only possible on Directed Acyclic Graphs (DAGs).",
      "For cycle detection in undirected graphs, check if an adjacent visited node is NOT the parent."
    ],
    summary: "Master BFS for shortest unweighted paths, DFS for traversal and cycle detection, Dijkstra for weighted shortest paths, and Kruskal/Prim for MSTs."
  },

  // ==========================================
  // DATABASE MANAGEMENT SYSTEMS (DBMS)
  // ==========================================
  "Normalization": {
    overview: "Database Normalization is the systematic process of organizing fields and tables of a relational database to minimize data redundancy, avoid insertion/update/deletion anomalies, and improve data integrity.",
    keyConcepts: [
      "Functional Dependency (FD): A constraint X -> Y means the value of X uniquely determines the value of Y.",
      "1NF (First Normal Form): All attributes must be atomic (no multivalued or composite attributes).",
      "2NF (Second Normal Form): In 1NF and no partial dependency (no non-prime attribute depends on a proper subset of any candidate key).",
      "3NF (Third Normal Form): In 2NF and no transitive dependency (for every X -> Y, either X is a superkey or Y is a prime attribute).",
      "BCNF (Boyce-Codd Normal Form): Stricter 3NF where for every non-trivial functional dependency X -> Y, X MUST be a super key."
    ],
    formulasAndRules: [
      "Prime attribute: An attribute that is a member of any candidate key.",
      "Armstrong's Axioms: Reflexivity (if Y subset X => X->Y), Augmentation (X->Y => XZ->YZ), Transitivity (X->Y and Y->Z => X->Z).",
      "Lossless Join Decomposition: R1 ∩ R2 -> R1 or R1 ∩ R2 -> R2 must hold in F+."
    ],
    codeExample: `-- Normalizing an unnormalized table
-- Unnormalized: Orders(order_id, customer_name, customer_email, product_id, product_name, price)
-- 3NF Decomposition:
CREATE TABLE Customers (customer_id INT PRIMARY KEY, name VARCHAR(100), email VARCHAR(100));
CREATE TABLE Products (product_id INT PRIMARY KEY, name VARCHAR(100), price DECIMAL(10,2));
CREATE TABLE Orders (order_id INT PRIMARY KEY, customer_id INT, order_date DATE, FOREIGN KEY (customer_id) REFERENCES Customers(customer_id));
CREATE TABLE OrderItems (order_id INT, product_id INT, quantity INT, PRIMARY KEY(order_id, product_id));`,
    examTips: [
      "In exams, always show candidate key determination first using attribute closures (X+).",
      "Every relation in BCNF is also in 3NF, but not every 3NF relation is in BCNF.",
      "3NF always guarantees dependency preservation and lossless join; BCNF may not always preserve all functional dependencies."
    ],
    summary: "1NF removes repeating groups, 2NF removes partial dependencies on candidate keys, 3NF eliminates transitive dependencies, and BCNF enforces that determinants are superkeys."
  },

  "ACID Properties and Transactions": {
    overview: "A database transaction is a logical unit of work consisting of one or more SQL operations executed as a single indivisible sequence. ACID properties guarantee data validity despite errors or system crashes.",
    keyConcepts: [
      "Atomicity: 'All or nothing'. Either every operation succeeds and commits, or in case of failure, all changes are rolled back.",
      "Consistency: The database remains in a valid state satisfying all integrity constraints before and after the transaction.",
      "Isolation: Concurrent execution of transactions yields the same state as if they were run serially.",
      "Durability: Once a transaction commits, its modifications are permanently recorded in non-volatile storage even across power failures.",
      "Concurrency Anomalies: Dirty Read (reading uncommitted data), Non-repeatable Read (rereading gives modified values), Phantom Read (rereading returns newly inserted rows)."
    ],
    formulasAndRules: [
      "Transaction States: Active -> Partially Committed -> Committed; or Active/Partially Committed -> Failed -> Aborted.",
      "SQL Isolation Levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable.",
      "Two-Phase Locking (2PL): Growing Phase (locks acquired, none released) and Shrinking Phase (locks released, none acquired)."
    ],
    codeExample: `-- Transaction with rollback in SQL
BEGIN TRANSACTION;
UPDATE Accounts SET balance = balance - 500 WHERE account_id = 101;
UPDATE Accounts SET balance = balance + 500 WHERE account_id = 202;
-- Verify constraints: if balance < 0, rollback
IF @@ERROR <> 0
    ROLLBACK;
ELSE
    COMMIT;`,
    examTips: [
      "WAL (Write-Ahead Logging) is the primary database mechanism ensuring Atomicity and Durability.",
      "2PL guarantees serializability, but Strict 2PL is required to prevent cascading rollbacks.",
      "Conflict Serializability: Construct a precedence (serialization) graph; if graph has no cycle, the schedule is conflict serializable."
    ],
    summary: "ACID ensures reliable transaction processing: Atomicity (WAL/Rollback), Consistency (Constraints), Isolation (2PL/Multi-version concurrency), Durability (Redo logging)."
  },

  "SQL Joins and Queries": {
    overview: "SQL joins combine columns from one or more tables based on a related column between them. Writing efficient queries using indexes, aggregations, and subqueries is fundamental to relational database management.",
    keyConcepts: [
      "INNER JOIN: Returns rows when there is a match in both tables.",
      "LEFT (OUTER) JOIN: Returns all rows from the left table and matched rows from the right table (NULL if no match).",
      "RIGHT (OUTER) JOIN: Returns all rows from right table and matched rows from left table.",
      "FULL OUTER JOIN: Returns all records when there is a match in either left or right table.",
      "CROSS JOIN: Cartesian product of all rows from both tables (N * M rows).",
      "Aggregate Functions: COUNT(), SUM(), AVG(), MIN(), MAX() with GROUP BY and HAVING filters."
    ],
    formulasAndRules: [
      "WHERE vs HAVING: WHERE filters rows BEFORE aggregation; HAVING filters aggregated groups AFTER GROUP BY.",
      "Subquery types: Scalar subquery (single value), Correlated subquery (references outer query per row), Common Table Expression (WITH CTE AS ...)."
    ],
    codeExample: `-- Complex SQL: Top department by average salary using JOIN & GROUP BY
SELECT d.department_name, COUNT(e.emp_id) AS total_employees, AVG(e.salary) AS avg_salary
FROM Departments d
INNER JOIN Employees e ON d.dept_id = e.dept_id
GROUP BY d.department_name
HAVING AVG(e.salary) > 60000
ORDER BY avg_salary DESC;`,
    examTips: [
      "Remember that NULL values are ignored by aggregate functions like AVG() and COUNT(column), but counted in COUNT(*).",
      "Avoid 'SELECT *' in production queries; request only needed attributes to allow index-only scans."
    ],
    summary: "Understand the visual set operations behind INNER, LEFT, RIGHT, and FULL joins, and master the query execution order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY."
  },

  // ==========================================
  // OPERATING SYSTEMS (OS)
  // ==========================================
  "Process Synchronization": {
    overview: "Process synchronization coordinates concurrent cooperating processes that share memory or resources, ensuring consistency and preventing race conditions in critical sections.",
    keyConcepts: [
      "Race Condition: A situation where multiple processes concurrently access and manipulate shared data, and the final outcome depends on the execution timing.",
      "Critical Section: The segment of code where shared resources are accessed. Must satisfy: Mutual Exclusion, Progress, and Bounded Waiting.",
      "Mutex (Mutual Exclusion Object): Locking mechanism; only the thread that locked the mutex can unlock it.",
      "Semaphores: Integer synchronization variable. Counting Semaphore (unrestricted value) and Binary Semaphore (0 or 1).",
      "Classical Problems: Producer-Consumer (Bounded Buffer), Readers-Writers problem, Dining Philosophers problem."
    ],
    formulasAndRules: [
      "wait(S) / P(S): while (S <= 0); S--; (decrements semaphore)",
      "signal(S) / V(S): S++; (increments semaphore and awakens waiting process)",
      "Spinlock: A lock where a thread sits in a loop repeatedly checking if the lock becomes available (busy waiting)."
    ],
    codeExample: `// Classical Producer-Consumer with Semaphores
Semaphore mutex = new Semaphore(1);
Semaphore empty = new Semaphore(BUFFER_SIZE);
Semaphore full = new Semaphore(0);

// Producer:
empty.acquire();
mutex.acquire();
// ... insert item into buffer ...
mutex.release();
full.release();

// Consumer:
full.acquire();
mutex.acquire();
// ... remove item from buffer ...
mutex.release();
empty.release();`,
    examTips: [
      "Peterson's Algorithm is a purely software-based solution for 2 processes; hardware solutions include TestAndSet and CompareAndSwap instructions.",
      "Semaphores do NOT have ownership; any thread can signal a semaphore to unblock another thread."
    ],
    summary: "Understand the 3 requirements for critical sections, binary and counting semaphores, busy waiting vs blocking queues, and the classic concurrency challenges."
  },

  "Virtual Memory and Paging": {
    overview: "Virtual Memory separates user logical memory from physical physical RAM, allowing execution of processes that may not be completely in memory and providing process memory isolation.",
    keyConcepts: [
      "Paging: Dividing logical memory into fixed-size blocks called Pages, and physical memory into same-sized blocks called Frames.",
      "Page Table: Translates logical page numbers to physical frame numbers using Memory Management Unit (MMU).",
      "TLB (Translation Lookaside Buffer): High-speed hardware associative cache storing recent page-to-frame mappings.",
      "Page Fault: Trap generated by MMU when an accessed page is not currently present in physical RAM (valid-invalid bit is 0).",
      "Page Replacement Algorithms: FIFO (First In First Out), LRU (Least Recently Used), Optimal (replaces page not used for longest time in future)."
    ],
    formulasAndRules: [
      "Effective Access Time (EAT): EAT = (TLB_hit_ratio * (TLB_access_time + Memory_access_time)) + ((1 - TLB_hit_ratio) * (TLB_access_time + 2 * Memory_access_time))",
      "Belady's Anomaly: FIFO page replacement anomaly where increasing physical frames increases the number of page faults.",
      "Thrashing: Occurs when a computer spends more time paging than executing processes due to over-allocated memory."
    ],
    codeExample: `// LRU Page Replacement Concept
// Given page sequence: 7, 0, 1, 2, 0, 3, 0, 4, 2, 3 with 3 frames
// Frames state over time:
// [7] -> [7,0] -> [7,0,1] -> [2,0,1] (7 replaced, least recently used)
// -> [2,0,1] (hit on 0) -> [2,0,3] (1 replaced) ...`,
    examTips: [
      "Optimal page replacement algorithm has the lowest possible page fault rate, but cannot be implemented in general purpose OS because it requires future knowledge.",
      "Working Set Model is the primary technique used by modern OS kernels to monitor process locality and prevent thrashing."
    ],
    summary: "Paging maps virtual pages to physical frames, TLB accelerates translation, page faults fetch data from disk swap, and replacement policies (LRU, FIFO) manage page eviction."
  },

  "Deadlocks and Prevention": {
    overview: "A deadlock is a situation where a set of processes are blocked because each process is holding a resource and waiting for another resource acquired by some other process in the set.",
    keyConcepts: [
      "4 Necessary Coffman Conditions: 1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, 4. Circular Wait.",
      "Deadlock Handling Strategies: Deadlock Prevention (design system to eliminate at least 1 condition), Deadlock Avoidance (e.g., Banker's Algorithm), Deadlock Detection and Recovery, or Ostrich Algorithm (ignore it).",
      "Resource Allocation Graph (RAG): Directed graph with processes and resources; a cycle indicates deadlock if all resources have single instances.",
      "Banker's Algorithm: Safe state test that verifies if a sequence of allocations exists where every process can complete."
    ],
    formulasAndRules: [
      "Banker's Algorithm: Need[i][j] = Max[i][j] - Allocation[i][j]",
      "Safe State Condition: If Work >= Need[i], Process i can finish, release resources Work = Work + Allocation[i]."
    ],
    codeExample: `// Banker's Algorithm Safety Check Loop (Conceptual)
boolean[] finish = new boolean[numProcesses];
int[] work = Arrays.copyOf(available, numResources);
while (true) {
    int found = -1;
    for (int p = 0; p < numProcesses; p++) {
        if (!finish[p] && canAllocate(need[p], work)) {
            found = p;
            break;
        }
    }
    if (found == -1) break;
    finish[found] = true;
    for (int r = 0; r < numResources; r++) work[r] += allocation[found][r];
}`,
    examTips: [
      "Remember: A cycle in a Resource Allocation Graph is a SUFFICIENT condition for deadlock ONLY if every resource has a single instance. With multiple instances, a cycle is necessary but not sufficient.",
      "To prevent Circular Wait: Impose a strict global ordering on all resource types and require processes to request resources in strictly increasing order."
    ],
    summary: "Learn the 4 Coffman conditions, RAG cycle detection, prevention strategies, and how to execute Banker's Algorithm table computations in exams."
  },

  // ==========================================
  // JAVA PROGRAMMING & OOP
  // ==========================================
  "Java OOP Concepts": {
    overview: "Object-Oriented Programming (OOP) in Java is centered around objects and classes. It models real-world entities through four fundamental pillars: Encapsulation, Inheritance, Polymorphism, and Abstraction.",
    keyConcepts: [
      "Encapsulation: Bundling data (fields) and methods operating on that data within a class, hiding internal representation using private access modifiers with getters and setters.",
      "Inheritance: Mechanism where a subclass inherits state and behaviors from a superclass (via 'extends'), promoting code reusability.",
      "Polymorphism: Compile-time (Method Overloading: same name, different signatures) and Runtime (Method Overriding: same name & signature in subclass, resolved dynamically via virtual method table).",
      "Abstraction: Hiding complex implementation details and showing only essential features to the user using abstract classes and interfaces."
    ],
    formulasAndRules: [
      "Access Modifiers: private (class only) -> default (package) -> protected (package + subclasses) -> public (everywhere).",
      "Dynamic Method Dispatch: Method call is resolved at runtime based on the actual object instance, not the reference variable type."
    ],
    codeExample: `// Polymorphism & Abstraction in Java
interface PaymentStrategy {
    void pay(double amount);
}

class UPIPayment implements PaymentStrategy {
    private String upiId;
    public UPIPayment(String upiId) { this.upiId = upiId; }
    @Override
    public void pay(double amount) {
        System.out.println("Paid $" + amount + " via UPI ID: " + upiId);
    }
}`,
    examTips: [
      "Java does NOT support multiple inheritance with classes (to avoid the Diamond Problem), but allows multiple interface implementations.",
      "A class declared 'final' cannot be extended; a method declared 'final' cannot be overridden; a variable declared 'final' cannot be reassigned."
    ],
    summary: "Encapsulation safeguards state, Inheritance structures hierarchies, Polymorphism decouples call sites, and Abstraction defines contracts."
  },

  "Java Collections Framework": {
    overview: "The Java Collections Framework (JCF) provides an architecture to store and manipulate groups of objects, featuring interfaces (List, Set, Queue, Map) and high-performance concrete implementations.",
    keyConcepts: [
      "List Interface: Ordered collection, allows duplicates. ArrayList (dynamic array, fast O(1) random access) vs LinkedList (doubly linked list, fast insertion/deletion).",
      "Set Interface: Unordered collection, NO duplicate elements. HashSet (hash table, O(1) average lookup) vs TreeSet (Red-Black tree, O(log N), naturally sorted).",
      "Map Interface: Key-value pairs, unique keys. HashMap (hash table with buckets) vs TreeMap (sorted keys) vs ConcurrentHashMap (thread-safe bucket-level locking).",
      "Queue Interface: FIFO queue. PriorityQueue (Min/Max Heap ordering), ArrayDeque (faster than Stack/LinkedList)."
    ],
    formulasAndRules: [
      "HashMap load factor: Default is 0.75; when bucket size reaches TREEIFY_THRESHOLD (8), bucket transforms into Red-Black Tree.",
      "hashCode() and equals() contract: If two objects are equal by .equals(), they MUST produce identical .hashCode()."
    ],
    codeExample: `// Working with Java Collections
Map<String, Integer> scoreMap = new HashMap<>();
scoreMap.put("Alice", 95);
scoreMap.put("Bob", 88);

// Java 8 stream processing
scoreMap.entrySet().stream()
    .filter(entry -> entry.getValue() >= 90)
    .forEach(e -> System.out.println("Top student: " + e.getKey()));`,
    examTips: [
      "Never use legacy classes like Vector or Hashtable in modern code; use ArrayList and HashMap or ConcurrentHashMap instead.",
      "Always override both equals() and hashCode() together whenever storing custom objects as keys in a HashMap or elements in a HashSet."
    ],
    summary: "Understand List vs Set vs Map, compare ArrayList and LinkedList, know the internal workings of HashMap buckets, and follow the hashCode-equals contract."
  }
};

/**
 * Fallback generator for custom or unlisted topics:
 * Generates structured, high-yield revision notes dynamically for any subject/topic name.
 */
function getStudyMaterialForTopic(topicName, subjectName = 'Core Subject') {
  if (studyMaterials[topicName]) {
    return studyMaterials[topicName];
  }

  // Look for case-insensitive or partial keyword matches
  const cleanTopic = String(topicName).toLowerCase();
  for (const [key, material] of Object.entries(studyMaterials)) {
    const cleanKey = key.toLowerCase();
    if (cleanTopic.includes(cleanKey) || cleanKey.includes(cleanTopic)) {
      return material;
    }
  }

  // Smart dynamic generator for custom topics
  return {
    overview: `Comprehensive academic study notes and revision guide for "${topicName}" within ${subjectName}. Master the core theoretical principles, system architectures, and practical application patterns.`,
    keyConcepts: [
      `Fundamental Definitions: Understand the precise terminology, core motivations, and foundational principles behind ${topicName}.`,
      `Architectural Workflows: Trace data flow, component interactions, and state transitions relevant to ${topicName}.`,
      `Design Trade-offs: Analyze performance vs. complexity trade-offs, scalability considerations, and resource constraints.`,
      `Practical Applications: Identify standard industry use-cases and recurring college examination questions.`
    ],
    formulasAndRules: [
      `Primary Invariant: Ensure state consistency and validity across all edge-cases for ${topicName}.`,
      `Complexity Targets: Benchmark time complexity, memory footprint, and I/O efficiency against alternative approaches.`,
      `Boundary Conditions: Always verify null handling, empty states, and off-by-one boundary constraints.`
    ],
    codeExample: `// Implementation Blueprint for ${topicName}
public class ${topicName.replace(/[^a-zA-Z0-9]/g, '')}Guide {
    // Step 1: Initialize data structures and prerequisites
    public static void execute() {
        System.out.println("Executing optimized workflow for ${topicName}...");
        // Step 2: Core algorithmic process / query logic
        // Step 3: Return verified output
    }
}`,
    examTips: [
      `In university exams, always start answers with a concise formal definition before drawing architectural diagrams for ${topicName}.`,
      `Highlight time and space complexities explicitly in a clear summary table.`,
      `Practice explaining common edge cases (empty inputs, maximum limits, race conditions) to gain full marks.`
    ],
    summary: `Review foundational concepts of ${topicName}, memorize key rules and complexity bounds, trace the algorithmic flow, and review past exam questions.`
  };
}

module.exports = {
  studyMaterials,
  getStudyMaterialForTopic
};
