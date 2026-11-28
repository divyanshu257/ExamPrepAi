/**
 * Pre-Built College Syllabi Templates
 * Ready-to-study course curriculums for computer science & engineering students.
 */

const syllabusTemplates = [
  {
    id: "btech-cs-core",
    name: "🎓 B.Tech Computer Science Core (Semester Exam)",
    description: "Comprehensive core curriculum covering DSA, DBMS, and Operating Systems with high-frequency exam topics.",
    defaultDailyHours: 4,
    subjects: [
      {
        name: "Data Structures & Algorithms",
        topics: [
          { name: "Dynamic Programming", difficulty: 5, previousScore: 40 },
          { name: "Binary Trees and BST", difficulty: 3, previousScore: 65 },
          { name: "Graph Algorithms", difficulty: 4, previousScore: 50 }
        ]
      },
      {
        name: "Database Management Systems",
        topics: [
          { name: "Normalization", difficulty: 4, previousScore: 60 },
          { name: "ACID Properties and Transactions", difficulty: 3, previousScore: 75 },
          { name: "SQL Joins and Queries", difficulty: 2, previousScore: 85 }
        ]
      },
      {
        name: "Operating Systems",
        topics: [
          { name: "Process Synchronization", difficulty: 5, previousScore: 45 },
          { name: "Virtual Memory and Paging", difficulty: 3, previousScore: 60 },
          { name: "Deadlocks and Prevention", difficulty: 4, previousScore: 55 }
        ]
      }
    ]
  },
  {
    id: "dsa-interview-sprint",
    name: "⚡ DSA & Technical Placement Sprint",
    description: "Intensive algorithmic preparation for campus placements, coding rounds, and technical interviews.",
    defaultDailyHours: 5,
    subjects: [
      {
        name: "Advanced Algorithms",
        topics: [
          { name: "Dynamic Programming", difficulty: 5, previousScore: 35 },
          { name: "Graph Algorithms", difficulty: 4, previousScore: 50 }
        ]
      },
      {
        name: "Core Data Structures",
        topics: [
          { name: "Binary Trees and BST", difficulty: 3, previousScore: 70 },
          { name: "Java Collections Framework", difficulty: 3, previousScore: 60 }
        ]
      }
    ]
  },
  {
    id: "fullstack-mern",
    name: "🌐 Full-Stack Web Development (MERN Stack)",
    description: "Complete modern web stack: React frontend, Express/Node.js backend, and MongoDB database architecture.",
    defaultDailyHours: 4,
    subjects: [
      {
        name: "Frontend Development",
        topics: [
          { name: "React Components & State Management", difficulty: 3, previousScore: 70 },
          { name: "Asynchronous JavaScript & REST APIs", difficulty: 4, previousScore: 55 }
        ]
      },
      {
        name: "Backend & Databases",
        topics: [
          { name: "Node.js & Express Routing Architecture", difficulty: 3, previousScore: 65 },
          { name: "MongoDB Schema Design & Mongoose", difficulty: 4, previousScore: 50 }
        ]
      }
    ]
  },
  {
    id: "java-enterprise",
    name: "☕ Java Programming & Enterprise Systems",
    description: "Deep dive into Object-Oriented Design, JVM memory management, Collections, and Concurrency in Java.",
    defaultDailyHours: 3,
    subjects: [
      {
        name: "Java Language Fundamentals",
        topics: [
          { name: "Java OOP Concepts", difficulty: 3, previousScore: 75 },
          { name: "Java Collections Framework", difficulty: 4, previousScore: 60 },
          { name: "Process Synchronization", difficulty: 4, previousScore: 50 }
        ]
      }
    ]
  }
];

module.exports = syllabusTemplates;
