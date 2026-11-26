import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";
import Company from "./models/Company.js";
import Experience from "./models/Experience.js";

const sampleCompanies = [
    {
        name: "Google",
        slug: "google",
        logo: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
        type: "product",
        description: "Multinational technology company focusing on search engine technology, cloud computing, software, and AI.",
        website: "https://careers.google.com",
        location: "Bengaluru, Hyderabad, Mountain View",
    },
    {
        name: "Microsoft",
        slug: "microsoft",
        logo: "https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg",
        type: "product",
        description: "Global developer of computer software, consumer electronics, and personal computers.",
        website: "https://careers.microsoft.com",
        location: "Hyderabad, Bengaluru, Noida",
    },
    {
        name: "Amazon",
        slug: "amazon",
        logo: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
        type: "product",
        description: "Global e-commerce and cloud computing giant renowned for customer obsession and leadership principles.",
        website: "https://amazon.jobs",
        location: "Bengaluru, Hyderabad, Chennai, Delhi NCR",
    },
    {
        name: "Uber",
        slug: "uber",
        logo: "https://upload.wikimedia.org/wikipedia/commons/c/cc/Uber_logo_2018.png",
        type: "product",
        description: "Mobility as a service provider connecting drivers and riders globally.",
        website: "https://www.uber.com/careers",
        location: "Bengaluru, Hyderabad",
    },
    {
        name: "Razorpay",
        slug: "razorpay",
        logo: "https://upload.wikimedia.org/wikipedia/commons/8/89/Razorpay_logo.svg",
        type: "startup",
        description: "Leading fintech unicorn powering seamless online and offline payments in India.",
        website: "https://razorpay.com/jobs",
        location: "Bengaluru",
    },
    {
        name: "Tata Consultancy Services",
        slug: "tata-consultancy-services",
        logo: "https://upload.wikimedia.org/wikipedia/commons/b/b1/Tata_Consultancy_Services_Logo.svg",
        type: "service",
        description: "Multinational information technology services and consulting enterprise.",
        website: "https://www.tcs.com/careers",
        location: "Pan India",
    },
    {
        name: "Zomato",
        slug: "zomato",
        logo: "https://upload.wikimedia.org/wikipedia/commons/b/bd/Zomato_Logo.svg",
        type: "startup",
        description: "Online restaurant search and food delivery platform.",
        website: "https://www.zomato.com/careers",
        location: "Gurugram, Bengaluru",
    },
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB for seeding...");

        // Clear existing data
        await Promise.all([
            User.deleteMany({}),
            Company.deleteMany({}),
            Experience.deleteMany({}),
        ]);
        console.log("Cleared existing collections.");

        // Create Admin
        const adminUser = await User.create({
            name: "Admin User",
            email: "admin@interviewhub.com",
            password: "adminpassword123",
            role: "admin",
            branch: "Computer Science",
            graduationYear: 2024,
            avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        });

        // Create Students
        const student1 = await User.create({
            name: "Arjun Sharma",
            email: "arjun@example.com",
            password: "password123",
            role: "student",
            branch: "Information Technology",
            graduationYear: 2025,
            avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        });

        const student2 = await User.create({
            name: "Priya Patel",
            email: "priya@example.com",
            password: "password123",
            role: "student",
            branch: "Computer Science",
            graduationYear: 2026,
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
        });

        const student3 = await User.create({
            name: "Rohan Verma",
            email: "rohan@example.com",
            password: "password123",
            role: "student",
            branch: "Electronics & Communication",
            graduationYear: 2025,
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
        });

        console.log("Users created.");

        // Create Companies
        const createdCompanies = await Company.insertMany(sampleCompanies);
        console.log(`Created ${createdCompanies.length} companies.`);

        const google = createdCompanies.find((c) => c.slug === "google");
        const microsoft = createdCompanies.find((c) => c.slug === "microsoft");
        const amazon = createdCompanies.find((c) => c.slug === "amazon");
        const uber = createdCompanies.find((c) => c.slug === "uber");
        const razorpay = createdCompanies.find((c) => c.slug === "razorpay");

        // Seed Experiences
        const sampleExperiences = [
            {
                author: student1._id,
                company: google._id,
                role: "Software Development Engineer (SDE-1)",
                year: 2025,
                offerType: "fulltime",
                result: "selected",
                overallDifficulty: 4,
                tips: "Focus heavily on Graph algorithms, Tree traversals, and dynamic programming. Speak your thought process clearly and write clean, modular production code.",
                isAnonymous: false,
                status: "approved",
                upvoteCount: 14,
                rounds: [
                    {
                        type: "online-test",
                        duration: 60,
                        difficulty: 4,
                        description: "2 algorithmic problems on Google's testing platform. Clean and optimal complexity required.",
                        questions: [
                            "Shortest path in a weighted grid with obstacles and fuel constraints",
                            "Longest substring with at most k distinct characters and distinct frequency",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 45,
                        difficulty: 4,
                        description: "Technical Round 1: In-depth DSA on Binary Search and Segment Trees.",
                        questions: [
                            "Implement median finding in a large streaming dataset",
                            "Range sum query with point updates using Segment Tree",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 45,
                        difficulty: 4,
                        description: "Technical Round 2: Graphs and recursion optimization.",
                        questions: [
                            "Clone a directed graph with cycle detection and caching",
                            "Word break problem variation with minimum cost",
                        ],
                    },
                    {
                        type: "hr",
                        duration: 30,
                        difficulty: 2,
                        description: "Googlyness and Leadership Round: Situational behavioral questions.",
                        questions: [
                            "Tell me about a time you had a technical disagreement with a team member.",
                            "Why Google, and how do you prioritize tasks when deadlines collide?",
                        ],
                    },
                ],
            },
            {
                author: student2._id,
                company: microsoft._id,
                role: "Software Engineering Intern",
                year: 2025,
                offerType: "intern",
                result: "selected",
                overallDifficulty: 3,
                tips: "Practice standard LeetCode Medium problems. They care a lot about edge cases, null checks, and testing your own code on paper/whiteboard.",
                isAnonymous: false,
                status: "approved",
                upvoteCount: 8,
                rounds: [
                    {
                        type: "online-test",
                        duration: 90,
                        difficulty: 3,
                        description: "Codility assessment with 3 coding questions and 1 debugging question.",
                        questions: [
                            "Maximum sum subsegment with non-overlapping constraints",
                            "String anagram pattern matching",
                            "Debug a race condition in a multi-threaded queue implementation",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 45,
                        difficulty: 3,
                        description: "Linked Lists, Stack and Trees. Interviewer was friendly and collaborative.",
                        questions: [
                            "Reverse nodes in k-group in a singly linked list",
                            "Lowest common ancestor in a binary search tree and binary tree",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 45,
                        difficulty: 4,
                        description: "System design basics for interns + OS concepts (threads vs processes, virtual memory).",
                        questions: [
                            "Design a rate limiter for an API endpoint",
                            "Explain how deadlock occurs and four conditions for prevention",
                        ],
                    },
                ],
            },
            {
                author: student3._id,
                company: amazon._id,
                role: "Software Development Engineer (SDE-1)",
                year: 2024,
                offerType: "fulltime",
                result: "rejected",
                overallDifficulty: 4,
                tips: "Do not underestimate Amazon Leadership Principles! Prepare at least 2 stories formatted using the STAR method for each principle.",
                isAnonymous: true,
                status: "approved",
                upvoteCount: 19,
                rounds: [
                    {
                        type: "online-test",
                        duration: 90,
                        difficulty: 3,
                        description: "2 DSA questions + Amazon Work Style Assessment simulation.",
                        questions: [
                            "Subtree with maximum average value",
                            "Minimum cost to connect all distribution centers (MST - Kruskal's algorithm)",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 60,
                        difficulty: 4,
                        description: "Data structures + Customer Obsession leadership questions.",
                        questions: [
                            "Design and implement LRU Cache with O(1) operations",
                            "STAR question: Describe when you sacrificed short-term speed for long-term customer benefit.",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 60,
                        difficulty: 4,
                        description: "Bar Raiser round: Deep dive into OOP design and concurrency.",
                        questions: [
                            "Design an in-memory Parking Lot system with different spot sizes and payment calculators",
                            "STAR question: Tell me about your biggest technical failure and what you learned.",
                        ],
                    },
                ],
            },
            {
                author: student1._id,
                company: razorpay._id,
                role: "Backend Engineer Intern",
                year: 2025,
                offerType: "intern",
                result: "selected",
                overallDifficulty: 3,
                tips: "Brush up on SQL queries, database indexing, RESTful conventions, and Node.js event loop fundamentals.",
                isAnonymous: false,
                status: "approved",
                upvoteCount: 5,
                rounds: [
                    {
                        type: "online-test",
                        duration: 60,
                        difficulty: 3,
                        description: "HackerEarth test with 2 coding questions and 15 MCQs on OS, DBMS, and Networks.",
                        questions: [
                            "Find cycle start node in a directed graph",
                            "Write SQL queries for nth highest transaction with grouping",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 45,
                        difficulty: 3,
                        description: "Node.js architecture, Promises, Redis caching patterns, and DB modeling.",
                        questions: [
                            "Explain how Node.js handles asynchronous I/O with libuv thread pool",
                            "Design idempotency for a payment webhook consumer",
                        ],
                    },
                ],
            },
            {
                author: student2._id,
                company: uber._id,
                role: "Software Engineer - Backend",
                year: 2026,
                offerType: "fulltime",
                result: "waiting",
                overallDifficulty: 5,
                tips: "High focus on concurrency, distributed systems, and real-time geospatial indexing (QuadTrees, H3, Geohash).",
                isAnonymous: true,
                status: "pending", // Sample pending submission for Admin Review Queue
                upvoteCount: 0,
                rounds: [
                    {
                        type: "online-test",
                        duration: 75,
                        difficulty: 4,
                        description: "Codesignal General Coding Assessment (GCA) with 4 questions.",
                        questions: [
                            "Matrix boundary traversal with directional simulation",
                            "Trie implementation with prefix frequency counts",
                        ],
                    },
                    {
                        type: "technical",
                        duration: 60,
                        difficulty: 5,
                        description: "Concurrency and dynamic programming.",
                        questions: [
                            "Multi-producer multi-consumer bounded queue with condition variables",
                            "Shortest path in a road network with dynamic edge weights",
                        ],
                    },
                ],
            },
        ];

        await Experience.insertMany(sampleExperiences);
        console.log(`Created ${sampleExperiences.length} sample interview experiences.`);

        console.log("\nDatabase seeded successfully!");
        console.log("Admin account: admin@interviewhub.com / adminpassword123");
        console.log("Student account: arjun@example.com / password123");
        process.exit(0);
    } catch (err) {
        console.error("Seeding error:", err);
        process.exit(1);
    }
};

seedDatabase();
