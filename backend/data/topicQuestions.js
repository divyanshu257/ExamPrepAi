/**
 * Topic-Specific Practice Question Bank
 * Provides targeted, topic-level diagnostic and practice MCQs with explanations.
 */

const topicQuestions = {
  // DSA TOPICS
  "Dynamic Programming": [
    {
      id: "dp-1",
      question: "Which of the following conditions is strictly necessary for a problem to be solvable via Dynamic Programming?",
      options: [
        "A) Greedy choice property and disjoint subproblems",
        "B) Optimal substructure and overlapping subproblems",
        "C) Non-polynomial time complexity and continuous variables",
        "D) Constant memory consumption across recursive calls"
      ],
      correctAnswer: "B",
      explanation: "Dynamic Programming requires two vital characteristics: Optimal Substructure (an optimal solution contains optimal solutions to subproblems) and Overlapping Subproblems (subproblems are reused multiple times, allowing caching/memoization)."
    },
    {
      id: "dp-2",
      question: "In the standard 0/1 Knapsack problem with N items and maximum weight W, what is the time complexity of the bottom-up DP table approach?",
      options: [
        "A) O(N log W)",
        "B) O(2^N)",
        "C) O(N * W)",
        "D) O(N + W)"
      ],
      correctAnswer: "C",
      explanation: "The standard 2D table has dimensions (N+1) x (W+1), with each cell taking O(1) constant time to compute based on previous rows. Thus, the total time complexity is pseudo-polynomial O(N * W)."
    },
    {
      id: "dp-3",
      question: "How does Tabulation (Bottom-Up) fundamentally differ from Memoization (Top-Down)?",
      options: [
        "A) Tabulation avoids call-stack recursion overhead by iteratively filling a table from base cases up.",
        "B) Memoization always uses strictly less space than tabulation.",
        "C) Tabulation cannot solve 2-dimensional problems.",
        "D) Memoization is only applicable to sorting algorithms."
      ],
      correctAnswer: "A",
      explanation: "Tabulation is an iterative bottom-up approach that solves smaller subproblems first and avoids call stack recursion depth issues (such as StackOverflowError), whereas Memoization is top-down recursion with caching."
    }
  ],

  "Binary Trees and BST": [
    {
      id: "tree-1",
      question: "Which traversal of a valid Binary Search Tree (BST) visits all keys in strictly non-decreasing ascending order?",
      options: [
        "A) Preorder (Root, Left, Right)",
        "B) Inorder (Left, Root, Right)",
        "C) Postorder (Left, Right, Root)",
        "D) Level-order (BFS Queue)"
      ],
      correctAnswer: "B",
      explanation: "By definition, for any node in a BST, all keys in the left subtree are smaller and all keys in the right subtree are larger. Hence, traversing Left -> Root -> Right yields the elements in strictly sorted ascending order."
    },
    {
      id: "tree-2",
      question: "When deleting a node that has TWO children in a BST, which node can safely replace it to preserve the BST invariant?",
      options: [
        "A) The root of the entire tree",
        "B) Either its inorder predecessor or its inorder successor",
        "C) Its immediate parent node",
        "D) Any arbitrary leaf node"
      ],
      correctAnswer: "B",
      explanation: "To preserve the BST property, a node with two children must be replaced by either its inorder predecessor (maximum value in left subtree) or its inorder successor (minimum value in right subtree), as these have at most one child."
    },
    {
      id: "tree-3",
      question: "What is the maximum number of nodes in a binary tree of height H (where a single root node has height 0)?",
      options: [
        "A) 2^H",
        "B) 2^(H+1) - 1",
        "C) 2H + 1",
        "D) H^2"
      ],
      correctAnswer: "B",
      explanation: "The maximum number of nodes in a full binary tree of height H is 2^0 + 2^1 + ... + 2^H = 2^(H+1) - 1."
    }
  ],

  "Graph Algorithms": [
    {
      id: "graph-1",
      question: "Why does standard Dijkstra's Algorithm fail or produce incorrect results on graphs containing negative edge weights?",
      options: [
        "A) It cannot maintain a Priority Queue with negative integers.",
        "B) It greedily assumes that once a vertex distance is finalized, no shorter path to that vertex can be found later.",
        "C) It only works on bipartite graphs.",
        "D) It encounters an infinite recursion loop immediately."
      ],
      correctAnswer: "B",
      explanation: "Dijkstra's greedy choice assumes that adding further edges can only increase path length. Negative edge weights violate this non-decreasing assumption. Bellman-Ford should be used for negative edge weights."
    },
    {
      id: "graph-2",
      question: "Which graph algorithm employs a Disjoint Set (Union-Find) data structure to prevent cycles while building a Minimum Spanning Tree?",
      options: [
        "A) Prim's Algorithm",
        "B) Kruskal's Algorithm",
        "C) Floyd-Warshall Algorithm",
        "D) Kosaraju's Algorithm"
      ],
      correctAnswer: "B",
      explanation: "Kruskal's algorithm sorts all edges by weight and greedily adds the smallest edge that does not form a cycle, using Disjoint Set Union (DSU) to check if two endpoints belong to the same connected component."
    }
  ],

  // DBMS TOPICS
  "Normalization": [
    {
      id: "norm-1",
      question: "A relation R is in 2NF if and only if it is in 1NF and what condition is satisfied?",
      options: [
        "A) There are no transitive dependencies.",
        "B) Every determinant is a candidate key.",
        "C) No non-prime attribute is partially dependent on any candidate key.",
        "D) Multi-valued dependencies are completely eliminated."
      ],
      correctAnswer: "C",
      explanation: "Second Normal Form (2NF) requires 1NF and eliminates partial functional dependencies, meaning no non-prime attribute may depend on only a proper subset of a composite candidate key."
    },
    {
      id: "norm-2",
      question: "Which normal form guarantees both Lossless Join decomposition AND Functional Dependency Preservation?",
      options: [
        "A) 3NF",
        "B) BCNF",
        "C) 4NF",
        "D) 5NF"
      ],
      correctAnswer: "A",
      explanation: "3NF always guarantees both Lossless Join and Dependency Preservation. In contrast, BCNF is stricter and may sometimes sacrifice dependency preservation to achieve elimination of redundancy."
    }
  ],

  "ACID Properties and Transactions": [
    {
      id: "acid-1",
      question: "Which database logging technique is primarily responsible for guaranteeing the Atomicity and Durability properties during crash recovery?",
      options: [
        "A) Write-Ahead Logging (WAL)",
        "B) Read-Committed Snapshotting",
        "C) B-Tree Leaf Node Splitting",
        "D) Bitmap Index Rebuilding"
      ],
      correctAnswer: "A",
      explanation: "Write-Ahead Logging (WAL) requires that log records describing changes must be written to non-volatile disk before the corresponding dirty database pages are written. This enables UNDO (for Atomicity) and REDO (for Durability) upon recovery."
    },
    {
      id: "acid-2",
      question: "In the Two-Phase Locking (2PL) protocol, what is the defining characteristic of the Shrinking Phase?",
      options: [
        "A) All locks are converted to shared read locks.",
        "B) Locks may be released, but NO new locks can be acquired.",
        "C) The transaction is aborted and rolled back.",
        "D) Tables are automatically compacted in memory."
      ],
      correctAnswer: "B",
      explanation: "Under 2PL, a transaction operates in two phases: the Growing Phase (locks can be acquired but none released) and the Shrinking Phase (locks may be released, but no new locks can be requested). This guarantees conflict serializability."
    }
  ],

  "SQL Joins and Queries": [
    {
      id: "sql-1",
      question: "What is the critical semantic difference between the WHERE clause and the HAVING clause in SQL?",
      options: [
        "A) WHERE filters individual rows before aggregation; HAVING filters groups after GROUP BY aggregation.",
        "B) WHERE is only allowed in UPDATE statements, while HAVING is for SELECT statements.",
        "C) HAVING is evaluated before the FROM clause.",
        "D) There is no functional difference; they are interchangeable."
      ],
      correctAnswer: "A",
      explanation: "The WHERE clause filters individual records before any grouping occurs. The HAVING clause applies condition filters to the aggregate summary groups produced by the GROUP BY clause."
    }
  ],

  // OS TOPICS
  "Process Synchronization": [
    {
      id: "sync-1",
      question: "Which of the following is NOT one of the 3 necessary requirements that any solution to the Critical Section problem must satisfy?",
      options: [
        "A) Mutual Exclusion",
        "B) Progress",
        "C) Bounded Waiting",
        "D) Real-Time Determinism"
      ],
      correctAnswer: "D",
      explanation: "The three classic requirements for the critical section problem are: Mutual Exclusion (only one process in critical section at a time), Progress (selection of next process cannot be postponed indefinitely), and Bounded Waiting (limit on times other processes enter)."
    },
    {
      id: "sync-2",
      question: "What is the key functional difference between a Binary Semaphore and a Mutex?",
      options: [
        "A) A Mutex has ownership semantics (only the thread that locked it can unlock it); a Semaphore can be signaled by any thread.",
        "B) Semaphores can only be implemented in software, not hardware.",
        "C) Mutexes allow up to 10 concurrent threads.",
        "D) Binary semaphores cannot be used for critical sections."
      ],
      correctAnswer: "A",
      explanation: "A Mutex enforces strict ownership: the exact thread that acquires the lock is the only thread allowed to release it. A Semaphore is a signaling mechanism with no ownership: one thread can wait() and a different thread can signal()."
    }
  ],

  "Virtual Memory and Paging": [
    {
      id: "vm-1",
      question: "What is Belady's Anomaly in operating system memory management?",
      options: [
        "A) The TLB hit ratio decreasing as page size increases.",
        "B) The phenomenon where allocating more physical page frames results in MORE page faults for FIFO page replacement.",
        "C) Virtual address space exceeding physical hard drive capacity.",
        "D) Thrashing caused by excessive CPU scheduling frequency."
      ],
      correctAnswer: "B",
      explanation: "Belady's Anomaly occurs specifically in FIFO page replacement, where adding more memory frames can counterintuitively cause the total number of page faults to increase for certain reference strings."
    }
  ],

  "Deadlocks and Prevention": [
    {
      id: "dl-1",
      question: "Which Coffman condition is effectively broken when an operating system enforces a global linear ordering on all resource IDs and requires processes to request resources in strictly increasing order?",
      options: [
        "A) Mutual Exclusion",
        "B) Hold and Wait",
        "C) No Preemption",
        "D) Circular Wait"
      ],
      correctAnswer: "D",
      explanation: "Imposing a total numerical ordering of all resource types F: R -> N and requiring that each process can only request resources in an increasing order of enumeration mathematically prevents any Circular Wait cycle from ever forming."
    }
  ]
};

/**
 * Helper to fetch topic questions with fallback generator
 */
function getQuestionsForTopic(topicName, subjectName = 'Core') {
  if (topicQuestions[topicName]) {
    return topicQuestions[topicName];
  }

  // Look for partial match
  const cleanTopic = String(topicName).toLowerCase();
  for (const [key, qList] of Object.entries(topicQuestions)) {
    if (cleanTopic.includes(key.toLowerCase()) || key.toLowerCase().includes(cleanTopic)) {
      return qList;
    }
  }

  // Dynamic practice questions for any custom topic
  return [
    {
      id: `custom-q1-${Date.now()}`,
      question: `In the study of ${topicName}, what is the primary architectural objective?`,
      options: [
        `A) Maximizing throughput and ensuring state consistency for ${topicName}`,
        `B) Disabling memory management entirely`,
        `C) Converting all synchronous operations into hardware interruptions`,
        `D) Completely eliminating all complexity bounds`
      ],
      correctAnswer: "A",
      explanation: `The foundational objective when designing and optimizing ${topicName} is to maximize execution efficiency while preserving invariant correctness and state consistency.`
    },
    {
      id: `custom-q2-${Date.now()}`,
      question: `When analyzing boundary conditions in ${topicName}, which scenario requires special validation?`,
      options: [
        `A) Only positive integer inputs`,
        `B) Empty states, null pointer references, and overflow limits`,
        `C) Standard average-case inputs`,
        `D) Constant execution times`
      ],
      correctAnswer: "B",
      explanation: `Robust implementations of ${topicName} must rigorously guard against null references, empty collections, and numerical overflow conditions to ensure fault tolerance.`
    },
    {
      id: `custom-q3-${Date.now()}`,
      question: `What is the recommended testing strategy when preparing ${topicName} for technical interviews and exams?`,
      options: [
        `A) Memorizing code without understanding state transitions`,
        `B) Tracing edge-case examples and benchmarking asymptotic time/space complexities`,
        `C) Skipping theoretical definitions`,
        `D) Only reviewing multiple choice questions`
      ],
      correctAnswer: "B",
      explanation: `Mastering ${topicName} requires tracing algorithmic flow on representative input cases and accurately determining asymptotic Big-O time and space complexity bounds.`
    }
  ];
}

module.exports = {
  topicQuestions,
  getQuestionsForTopic
};
