import Experience from "../models/Experience.js";
import Company from "../models/Company.js";

// Curated high-frequency question bank
const CURATED_QUESTIONS = [
    {
        id: "q-1",
        title: "Shortest Path in a Weighted Grid with Obstacles",
        category: "dsa",
        categoryLabel: "Data Structures & Algorithms",
        difficulty: "hard",
        companies: ["Google", "Uber"],
        frequency: "High (Asked 18+ times)",
        description: "Given an m x n integer matrix grid where each cell is either empty (0) or has an obstacle (1), find the minimum number of steps to walk from the upper left corner to the lower right corner given that you can eliminate at most k obstacles.",
        examples: [
            "Input: grid = [[0,0,0],[1,1,0],[0,0,0],[0,1,1],[0,0,0]], k = 1\nOutput: 6\nExplanation: Eliminate obstacle at (1,0) or (1,1) for shortest path.",
        ],
        hints: [
            "Use Breadth-First Search (BFS) since all edge steps have equal weight.",
            "Maintain the state as (row, col, remaining_eliminations) to prevent redundant cycles.",
            "Early return as soon as the target cell (m-1, n-1) is popped from the queue.",
        ],
        timeComplexity: "O(m * n * k)",
        spaceComplexity: "O(m * n * k)",
        codeSnippet: `function shortestPath(grid, k) {
    const m = grid.length, n = grid[0].length;
    if (m === 1 && n === 1) return 0;
    
    // queue elements: [row, col, remainingEliminations, steps]
    const queue = [[0, 0, k, 0]];
    const visited = new Set(['0,0,' + k]);
    
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    
    while (queue.length > 0) {
        const [r, c, rem, steps] = queue.shift();
        
        for (const [dr, dc] of dirs) {
            const nr = r + dr, nc = c + dc;
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            
            const nextRem = rem - grid[nr][nc];
            if (nextRem < 0) continue;
            
            if (nr === m - 1 && nc === n - 1) return steps + 1;
            
            const key = \`\${nr},\${nc},\${nextRem}\`;
            if (!visited.has(key)) {
                visited.add(key);
                queue.push([nr, nc, nextRem, steps + 1]);
            }
        }
    }
    return -1;
}`,
    },
    {
        id: "q-2",
        title: "Design a High-Throughput Distributed Rate Limiter",
        category: "system-design",
        categoryLabel: "System Design",
        difficulty: "medium",
        companies: ["Microsoft", "Uber", "Razorpay"],
        frequency: "Very High (Standard Tier 1 Question)",
        description: "Design an API rate limiter that can handle 100,000 requests per second across multiple regional data centers while enforcing per-user sliding window rate limits (e.g., 60 requests per minute).",
        examples: [
            "Requirement 1: Low latency (< 5ms overhead per request)\nRequirement 2: Accurate sliding window rate limits with minimal memory overhead\nRequirement 3: Fault tolerant if centralized Redis cluster is temporarily partitioned.",
        ],
        hints: [
            "Compare Token Bucket vs Leaky Bucket vs Sliding Window Log vs Sliding Window Counter.",
            "Use Redis sorted sets (ZSET) or Lua scripts for atomic increment and expiry checks.",
            "Implement local memory caching with Redis sync to avoid network round-trip overhead on every request.",
        ],
        timeComplexity: "O(1) Redis atomic operation using Lua script",
        spaceComplexity: "O(Users * Window_Size)",
        codeSnippet: `// Redis Lua Script for sliding window counter rate limiter
const RATE_LIMIT_LUA = \`
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local clearBefore = now - window

redis.call('ZREMRANGEBYSCORE', key, 0, clearBefore)
local currentRequests = redis.call('ZCARD', key)

if currentRequests < limit then
    redis.call('ZADD', key, now, now)
    redis.call('EXPIRE', key, math.ceil(window / 1000))
    return 1
else
    return 0
end
\`;`,
    },
    {
        id: "q-3",
        title: "Implement LRU Cache with O(1) Get and Put Operations",
        category: "dsa",
        categoryLabel: "Data Structures & Algorithms",
        difficulty: "medium",
        companies: ["Amazon", "Google", "Microsoft"],
        frequency: "Very High",
        description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class with get(key) and put(key, value) in O(1) average time complexity.",
        examples: [
            "lRUCache.put(1, 1);\nlRUCache.put(2, 2);\nlRUCache.get(1);    // returns 1\nlRUCache.put(3, 3); // evicts key 2\nlRUCache.get(2);    // returns -1 (not found)",
        ],
        hints: [
            "Use a Hash Map combined with a Doubly Linked List.",
            "The Hash Map allows O(1) key lookups to node pointers.",
            "The Doubly Linked List allows O(1) removal and insertion of nodes at the head or tail.",
        ],
        timeComplexity: "O(1) for both get and put",
        spaceComplexity: "O(Capacity)",
        codeSnippet: `class Node {
    constructor(key, val) {
        this.key = key;
        this.val = val;
        this.prev = null;
        this.next = null;
    }
}

class LRUCache {
    constructor(capacity) {
        this.cap = capacity;
        this.map = new Map();
        this.head = new Node(0, 0);
        this.tail = new Node(0, 0);
        this.head.next = this.tail;
        this.tail.prev = this.head;
    }

    get(key) {
        if (!this.map.has(key)) return -1;
        const node = this.map.get(key);
        this._remove(node);
        this._insert(node);
        return node.val;
    }

    put(key, val) {
        if (this.map.has(key)) this._remove(this.map.get(key));
        if (this.map.size === this.cap) {
            this.map.delete(this.tail.prev.key);
            this._remove(this.tail.prev);
        }
        const newNode = new Node(key, val);
        this._insert(newNode);
        this.map.set(key, newNode);
    }

    _remove(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    _insert(node) {
        node.next = this.head.next;
        node.prev = this.head;
        this.head.next.prev = node;
        this.head.next = node;
    }
}`,
    },
    {
        id: "q-4",
        title: "Design Idempotency for Distributed Payment Webhooks",
        category: "backend",
        categoryLabel: "Backend & Systems",
        difficulty: "medium",
        companies: ["Razorpay", "Uber"],
        frequency: "High",
        description: "Payment gateways can deliver webhooks multiple times due to network retries (at-least-once delivery). How do you design an idempotent processing layer in Node.js/PostgreSQL so a customer is never billed or credited twice?",
        examples: [
            "Payment Gateway sends webhook: event_id: 'evt_123', payment_id: 'pay_999', status: 'captured'.\nGateway receives connection reset, so it retries sending 'evt_123' 10 seconds later.",
        ],
        hints: [
            "Use an Idempotency-Key header combined with an atomic Redis SETNX or unique database constraint.",
            "Record states: 'PROCESSING', 'SUCCEEDED', 'FAILED' with lock timeout.",
            "Wrap financial updates inside a database transaction (SELECT FOR UPDATE).",
        ],
        timeComplexity: "O(1) database lookup",
        spaceComplexity: "O(Unique events in retention period)",
        codeSnippet: `async function processPaymentWebhook(eventId, payload) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        // Atomic insert or ignore
        const insertRes = await client.query(
            \`INSERT INTO webhook_events (event_id, status, payload, created_at)
             VALUES ($1, 'PROCESSING', $2, NOW())
             ON CONFLICT (event_id) DO NOTHING
             RETURNING status\`,
            [eventId, payload]
        );
        
        if (insertRes.rows.length === 0) {
            // Event was already processed or currently being handled
            await client.query('ROLLBACK');
            return { message: "Already processed (idempotent)" };
        }
        
        // Execute business logic (credit balance, update order)
        await fulfillOrder(payload.orderId, client);
        
        await client.query(
            \`UPDATE webhook_events SET status = 'COMPLETED' WHERE event_id = $1\`,
            [eventId]
        );
        
        await client.query('COMMIT');
        return { success: true };
    } catch (err) {
        await client.query('ROLLBACK');
        throw err;
    } finally {
        client.release();
    }
}`,
    },
    {
        id: "q-5",
        title: "Behavioral: Disagreement with a Senior Engineer (STAR)",
        category: "behavioral",
        categoryLabel: "Behavioral & Leadership",
        difficulty: "easy",
        companies: ["Google", "Amazon", "Microsoft"],
        frequency: "Asked in 90%+ of interviews",
        description: "Tell me about a time you had a strong technical disagreement with a team member or senior lead. How did you handle it and what was the outcome?",
        examples: [
            "Situation: Architect wanted to use MongoDB; you analyzed workload was relational with heavy joins.\nTask: Prove your recommendation respectfully without escalating conflict.\nAction: Built a proof-of-concept benchmark measuring read/write latency under peak load.\nResult: Lead agreed with data; team adopted PostgreSQL, reducing production query latency by 40%.",
        ],
        hints: [
            "Never badmouth coworkers or blame personal egos.",
            "Focus on objective data, benchmarks, and customer benefit rather than opinions.",
            "Demonstrate Amazon principle: 'Have Backbone; Disagree and Commit'.",
        ],
        timeComplexity: "N/A",
        spaceComplexity: "N/A",
        codeSnippet: `// The STAR Response Framework
1. Situation: Set context (company, project, constraints) in 2-3 sentences.
2. Task: Explain your specific responsibility and what the clash of ideas was.
3. Action: Walk through your objective actions (benchmarking, PoC, respectful dialogue).
4. Result: Conclude with measurable positive impact and professional takeaway.`,
    },
    {
        id: "q-6",
        title: "How Does Node.js Libuv Event Loop Handle I/O?",
        category: "backend",
        categoryLabel: "Backend & Systems",
        difficulty: "medium",
        companies: ["Razorpay", "Zomato", "Uber"],
        frequency: "High",
        description: "Explain in detail the phases of the Node.js event loop (Timers, Pending Callbacks, Poll, Check, Close) and how microtasks (process.nextTick vs Promise.then) are executed between phases.",
        examples: [
            "Explain what runs first:\nsetTimeout(() => console.log('timeout'), 0);\nsetImmediate(() => console.log('immediate'));\nprocess.nextTick(() => console.log('nextTick'));\nPromise.resolve().then(() => console.log('promise'));",
        ],
        hints: [
            "nextTickQueue runs immediately after the current operation finishes, before the next event loop phase.",
            "Promise microtasks run right after nextTickQueue.",
            "Poll phase retrieves new I/O events; executes I/O related callbacks.",
        ],
        timeComplexity: "O(1) loop iteration",
        spaceComplexity: "O(Queue items)",
        codeSnippet: `// Output Execution Order:
// 1. Synchronous code
// 2. process.nextTick()
// 3. Promise microtasks
// 4. Timers (setTimeout / setInterval)
// 5. Check phase (setImmediate)`,
    },
    {
        id: "q-7",
        title: "Clone a Directed Graph with Cycle Detection",
        category: "dsa",
        categoryLabel: "Data Structures & Algorithms",
        difficulty: "medium",
        companies: ["Google", "Amazon"],
        frequency: "High",
        description: "Given a reference of a node in a connected undirected graph, return a deep copy (clone) of the graph. Each node contains a value and a list of its neighbors.",
        examples: [
            "Input: adjList = [[2,4],[1,3],[2,4],[1,3]]\nOutput: Deep cloned nodes where references are entirely new objects with identical topology.",
        ],
        hints: [
            "Use a Hash Map mapping original Node -> Cloned Node to prevent infinite loops in cyclic graphs.",
            "Can be solved cleanly via DFS (recursion) or BFS (queue).",
        ],
        timeComplexity: "O(V + E) where V is vertices, E is edges",
        spaceComplexity: "O(V) to store cloned nodes in map",
        codeSnippet: `function cloneGraph(node) {
    if (!node) return null;
    const visited = new Map();
    
    function dfs(curr) {
        if (visited.has(curr)) return visited.get(curr);
        
        const copy = new Node(curr.val);
        visited.set(curr, copy);
        
        for (const neighbor of curr.neighbors) {
            copy.neighbors.push(dfs(neighbor));
        }
        return copy;
    }
    
    return dfs(node);
}`,
    },
];

// GET /api/questions (with category, difficulty, company, search filters)
export const getQuestions = async (req, res, next) => {
    try {
        const { category, difficulty, company, search, page = 1, limit = 12 } = req.query;

        // Also fetch any dynamic questions from approved experiences
        const approvedExperiences = await Experience.find({ status: "approved" })
            .populate("company", "name slug logo")
            .select("company role overallDifficulty rounds");

        const dynamicQuestions = [];
        let dynIdx = 100;
        for (const exp of approvedExperiences) {
            const compName = exp.company?.name || "Tech Company";
            const diffLabel = exp.overallDifficulty <= 2 ? "easy" : exp.overallDifficulty >= 4 ? "hard" : "medium";

            for (const round of exp.rounds || []) {
                for (const qText of round.questions || []) {
                    if (qText && qText.trim()) {
                        let cat = "dsa";
                        let catLabel = "Data Structures & Algorithms";
                        if (round.type === "hr") {
                            cat = "behavioral";
                            catLabel = "Behavioral & Leadership";
                        } else if (round.type === "system-design") {
                            cat = "system-design";
                            catLabel = "System Design";
                        } else if (round.type === "technical") {
                            cat = "dsa";
                            catLabel = "Data Structures & Algorithms";
                        }

                        dynIdx++;
                        dynamicQuestions.push({
                            id: `dyn-${dynIdx}`,
                            title: qText.trim(),
                            category: cat,
                            categoryLabel: catLabel,
                            difficulty: diffLabel,
                            companies: [compName],
                            frequency: `Reported in ${exp.role} round`,
                            description: `This question was specifically asked during the ${round.type} evaluation for ${exp.role} at ${compName}.`,
                            examples: ["Real candidate interview question. Formulate a structured solution step-by-step."],
                            hints: [
                                "Clarify edge cases with the interviewer before jumping into writing code.",
                                "Analyze time and space complexity trade-offs out loud.",
                            ],
                            timeComplexity: "Depends on algorithm chosen",
                            spaceComplexity: "Depends on data structures used",
                            codeSnippet: `// Approach for: ${qText.trim()}\n// 1. Clarify constraints\n// 2. Draft brute-force baseline\n// 3. Optimize with appropriate data structure\nfunction solution() {\n    // Implementation\n}`,
                        });
                    }
                }
            }
        }

        // Combine curated + dynamic questions (dedup by title lowercase)
        const seen = new Set();
        const allQuestions = [];
        for (const q of [...CURATED_QUESTIONS, ...dynamicQuestions]) {
            const key = q.title.toLowerCase().trim();
            if (!seen.has(key)) {
                seen.add(key);
                allQuestions.push(q);
            }
        }

        // Apply filters
        let filtered = allQuestions;

        if (category && category !== "all") {
            filtered = filtered.filter((q) => q.category === category);
        }

        if (difficulty && difficulty !== "all") {
            filtered = filtered.filter((q) => q.difficulty === difficulty.toLowerCase());
        }

        if (company && company !== "all") {
            const compRegex = new RegExp(company.trim(), "i");
            filtered = filtered.filter((q) => q.companies.some((c) => compRegex.test(c)));
        }

        if (search && search.trim()) {
            const s = search.toLowerCase().trim();
            filtered = filtered.filter(
                (q) =>
                    q.title.toLowerCase().includes(s) ||
                    q.description.toLowerCase().includes(s) ||
                    q.companies.some((c) => c.toLowerCase().includes(s))
            );
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
        const total = filtered.length;
        const start = (pageNum - 1) * limitNum;
        const paginated = filtered.slice(start, start + limitNum);

        res.json({
            questions: paginated,
            pagination: {
                total,
                pages: Math.ceil(total / limitNum),
                page: pageNum,
                limit: limitNum,
            },
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/questions/:id
export const getQuestionById = async (req, res, next) => {
    try {
        const { id } = req.params;

        // Check curated first
        let found = CURATED_QUESTIONS.find((q) => q.id === id);

        // If not curated, check dynamic generated list
        if (!found) {
            const approvedExperiences = await Experience.find({ status: "approved" })
                .populate("company", "name slug logo")
                .select("company role overallDifficulty rounds");

            let dynIdx = 100;
            for (const exp of approvedExperiences) {
                const compName = exp.company?.name || "Tech Company";
                const diffLabel = exp.overallDifficulty <= 2 ? "easy" : exp.overallDifficulty >= 4 ? "hard" : "medium";

                for (const round of exp.rounds || []) {
                    for (const qText of round.questions || []) {
                        dynIdx++;
                        if (`dyn-${dynIdx}` === id) {
                            found = {
                                id,
                                title: qText.trim(),
                                category: round.type === "hr" ? "behavioral" : round.type === "system-design" ? "system-design" : "dsa",
                                categoryLabel: round.type === "hr" ? "Behavioral & Leadership" : round.type === "system-design" ? "System Design" : "Data Structures & Algorithms",
                                difficulty: diffLabel,
                                companies: [compName],
                                frequency: `Reported in ${exp.role} round`,
                                description: `This question was asked during the ${round.type} round for ${exp.role} at ${compName}.`,
                                examples: ["Verify boundary constraints and negative inputs."],
                                hints: ["Discuss brute force first, then optimize.", "Mention time and space complexity explicitly."],
                                timeComplexity: "O(N) or optimal logarithmic",
                                spaceComplexity: "O(1) auxiliary space preferred",
                                codeSnippet: `// Solution outline for: ${qText.trim()}\nfunction solveProblem(input) {\n    // Clean, production-ready implementation\n    return result;\n}`,
                            };
                            break;
                        }
                    }
                    if (found) break;
                }
                if (found) break;
            }
        }

        if (!found) {
            res.status(404);
            throw new Error("Question not found");
        }

        // Also find 3 related questions
        const related = CURATED_QUESTIONS.filter((q) => q.id !== found.id && q.category === found.category).slice(0, 3);

        res.json({ question: found, related });
    } catch (err) {
        next(err);
    }
};
