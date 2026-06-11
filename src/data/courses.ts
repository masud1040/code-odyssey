import { Code, Database, Cpu } from "lucide-react";

export interface CourseModule {
  title: string;
  topics: string[];
}

export interface Semester {
  name: string;
  modules: CourseModule[];
}

export interface DemoClass {
  title: string;
  duration: string;
  videoUrl: string;
  thumbnail?: string;
}

export interface Instructor {
  name: string;
  role: string;
  avatar: string;
}

export interface CourseData {
  id: string;
  icon: typeof Code;
  title: string;
  desc: string;
  fullDesc: string;
  price: string;
  priceAmount: number;
  duration: string;
  students: string;
  tag: string;
  gradient: string;
  instructors: Instructor[];
  semesters: Semester[];
  demoClasses: DemoClass[];
  features: string[];
}

export const coursesData: CourseData[] = [
  {
    id: "cse-fundamentals",
    icon: Code,
    title: "ZEMON CSE Fundamentals With Hottered",
    desc: "C, C++, Problem solving, Data Structures & Algorithms — মূল ভিত্তি গড়ে তোলো।",
    fullDesc:
      "তোমরা যারা CSE সাবজেক্টে পড়ছো/পড়তেছো কিন্তু কোন একটা কারনে কম্পিউটার সাইন্সের ফান্ডামেন্টালস টপিক গুলো ভালোভাবে শিখতে পারো নি কিংবা যারা বিভিন্ন কারনে CSE তে পড়তে পারো নি তাদের জন্য ZEMON Computer Science Fundamentals With Hottered এই কোর্সটি। এছাড়া কম্পিটিটিভ প্রোগ্রামিং জগতে ভালো করতে চাও তাদের জন্য এই কোর্সটি হতেই পারে চমৎকার। শিখতে গেলে যা যা লাগবে সেগুলো প্রোভাইড করব আমরা তোমার শুধু লেগে থাকতে হবে, হার্ড ওয়ার্ক করতে হবে।",
    price: "৳ 12,000",
    priceAmount: 12000,
    duration: "6 months",
    students: "1.2k+",
    tag: "Most Popular",
    gradient: "from-primary/10 to-primary-glow/10",
    instructors: [
      { name: "Jhankar Mahbub", role: "Lead Instructor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=jhankar" },
      { name: "Mahmud Pias", role: "Instructor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=mahmud" },
    ],
    semesters: [
      {
        name: "Semester 1",
        modules: [
          {
            title: "Introduction to Programming in C Language",
            topics: [
              "Basic programming concepts",
              "Input and Output Statements",
              "Variables",
              "Data types",
              "Operators",
              "Conditional Statements (if-else, nested if-else)",
              "Loop (For, While), Nested Loop",
              "Array, Array Operations",
              "Dynamic Array",
              "String, String Operations",
              "Function, Pointer",
              "Recursion",
            ],
          },
          {
            title: "Problem-solving Part - 01",
            topics: [
              "Basic Problem solving",
              "Math related problems",
              "Loop related problems",
              "Array related problems",
              "String related problems",
              "Function related problems",
              "Introduction to various Online judge",
            ],
          },
          {
            title: "Introduction to C++ For DSA",
            topics: [
              "Familiar with C++ syntax",
              "min(), max(), swap() function in C++",
              "Common Header file in C++",
              "String Class in C++",
              "Dynamic Memory Allocation",
              "Introduction to Class & Object",
              "Array of Classes",
              "Array of Object",
            ],
          },
        ],
      },
      {
        name: "Semester 2",
        modules: [
          {
            title: "Data Structures",
            topics: [
              "Linked List (Singly, Doubly, Circular)",
              "Stack & Queue",
              "Binary Tree",
              "Binary Search Tree (BST)",
              "Heap / Priority Queue",
              "Hash Table / Hash Map",
              "Graph Representation",
            ],
          },
          {
            title: "Algorithms",
            topics: [
              "Sorting Algorithms (Bubble, Merge, Quick)",
              "Searching (Binary Search)",
              "Recursion & Backtracking",
              "Dynamic Programming Basics",
              "Greedy Algorithms",
              "BFS & DFS",
            ],
          },
        ],
      },
      {
        name: "Semester 3",
        modules: [
          {
            title: "Advanced Problem Solving",
            topics: [
              "Advanced DP Patterns",
              "Graph Algorithms (Dijkstra, Floyd-Warshall)",
              "Segment Tree & BIT",
              "Number Theory",
              "String Algorithms (KMP, Rabin-Karp)",
              "Competitive Programming Strategies",
            ],
          },
        ],
      },
    ],
    demoClasses: [
      { title: "কিভাবে C প্রোগ্রামিং শুরু করবে?", duration: "45 min", videoUrl: "#" },
      { title: "Variables & Data Types — সহজ বাংলায়", duration: "38 min", videoUrl: "#" },
      { title: "Loop দিয়ে Pattern তৈরি করো", duration: "52 min", videoUrl: "#" },
      { title: "Array Basics — একদম শূন্য থেকে", duration: "40 min", videoUrl: "#" },
    ],
    features: [
      "200+ hours of video content",
      "500+ problem solving exercises",
      "Live support via Discord",
      "Weekly assignments & quizzes",
      "Certificate of completion",
      "Lifetime access",
    ],
  },
  {
    id: "software-development",
    icon: Database,
    title: "Software Development Project (FastAPI)",
    desc: "Modern backend development with AI-powered frontend, REST APIs and real projects.",
    fullDesc:
      "এই কোর্সে তুমি শিখবে কিভাবে FastAPI দিয়ে production-grade backend তৈরি করতে হয়। REST API, Authentication, Database Integration, Deployment — সব কিছু real-world project এর মাধ্যমে শেখানো হবে। AI-powered frontend tools ব্যবহার করে full-stack application build করবে।",
    price: "৳ 15,000",
    priceAmount: 15000,
    duration: "5 months",
    students: "800+",
    tag: "New",
    gradient: "from-success/10 to-primary/10",
    instructors: [
      { name: "Tanvir Ahmed", role: "Lead Instructor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=tanvir" },
      { name: "Rafiq Islam", role: "Instructor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=rafiq" },
    ],
    semesters: [
      {
        name: "Semester 1",
        modules: [
          {
            title: "Python Fundamentals",
            topics: ["Python Basics", "OOP in Python", "File Handling", "Error Handling", "Modules & Packages"],
          },
          {
            title: "FastAPI Basics",
            topics: ["REST API Concepts", "FastAPI Setup", "Routes & Endpoints", "Request/Response Models", "Pydantic Validation"],
          },
        ],
      },
      {
        name: "Semester 2",
        modules: [
          {
            title: "Database & Authentication",
            topics: ["PostgreSQL", "SQLAlchemy ORM", "JWT Authentication", "OAuth2", "Role-based Access"],
          },
          {
            title: "Full-Stack Project",
            topics: ["React Frontend", "API Integration", "Deployment (Docker)", "CI/CD Pipeline", "Final Project"],
          },
        ],
      },
    ],
    demoClasses: [
      { title: "FastAPI কেন শিখবে?", duration: "35 min", videoUrl: "#" },
      { title: "প্রথম REST API তৈরি করো", duration: "48 min", videoUrl: "#" },
      { title: "Database Integration — PostgreSQL", duration: "42 min", videoUrl: "#" },
    ],
    features: [
      "150+ hours of video content",
      "10+ real-world projects",
      "Live mentorship sessions",
      "Code review & feedback",
      "Certificate of completion",
      "Job placement support",
    ],
  },
  {
    id: "competitive-programming",
    icon: Cpu,
    title: "Competitive Programming Track",
    desc: "Codeforces Pupil থেকে CodeChef 2-3 Star পর্যন্ত — মেন্টরশিপসহ পূর্ণ গাইডলাইন।",
    fullDesc:
      "Competitive Programming এ ভালো করতে চাইলে এই কোর্স তোমার জন্য। Codeforces Pupil থেকে শুরু করে Expert পর্যন্ত journey তে আমরা থাকব তোমার সাথে। সপ্তাহে ২টি লাইভ ক্লাস, কন্টেস্ট analysis, এবং ১-on-১ মেন্টরশিপ — সব মিলিয়ে এটি তোমার CP career এর best investment হবে।",
    price: "৳ 18,000",
    priceAmount: 18000,
    duration: "8 months",
    students: "500+",
    tag: "Advanced",
    gradient: "from-warning/10 to-destructive/10",
    instructors: [
      { name: "Shahriar Manzoor", role: "Lead Mentor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=shahriar" },
      { name: "Asif Haider", role: "Mentor", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=asif" },
    ],
    semesters: [
      {
        name: "Phase 1 — Foundation",
        modules: [
          {
            title: "Number Theory & Math",
            topics: ["Primes & Sieve", "GCD/LCM", "Modular Arithmetic", "Combinatorics", "Probability"],
          },
          {
            title: "Data Structures for CP",
            topics: ["Segment Tree", "BIT / Fenwick Tree", "Disjoint Set (DSU)", "Trie", "Sparse Table"],
          },
        ],
      },
      {
        name: "Phase 2 — Intermediate",
        modules: [
          {
            title: "Graph Algorithms",
            topics: ["Shortest Path (Dijkstra, Bellman-Ford)", "MST (Kruskal, Prim)", "Topological Sort", "SCC / Bridges", "Network Flow"],
          },
          {
            title: "Dynamic Programming",
            topics: ["Classical DP", "DP on Trees", "Bitmask DP", "Digit DP", "DP Optimization (CHT, Knuth)"],
          },
        ],
      },
    ],
    demoClasses: [
      { title: "CP শুরু করবে কিভাবে?", duration: "50 min", videoUrl: "#" },
      { title: "Codeforces Div-2 Contest Walkthrough", duration: "65 min", videoUrl: "#" },
    ],
    features: [
      "Weekly live contests",
      "1-on-1 mentorship",
      "Contest analysis sessions",
      "Curated problem sets (500+)",
      "Rating improvement guarantee",
      "Community & Discord access",
    ],
  },
];
