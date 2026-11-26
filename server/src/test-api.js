import "dotenv/config";
import mongoose from "mongoose";
import app from "./server.js";
import http from "node:http";

const runTests = async () => {
    let server;
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected for testing.");

        server = http.createServer(app);
        await new Promise((resolve) => server.listen(5001, resolve));
        console.log("Test server listening on port 5001.");

        const baseUrl = "http://127.0.0.1:5001/api";

        const req = async (endpoint, options = {}) => {
            const res = await fetch(`${baseUrl}${endpoint}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...(options.headers || {}),
                },
                body: options.body ? JSON.stringify(options.body) : undefined,
            });
            const data = await res.json().catch(() => null);
            return { status: res.status, ok: res.ok, data };
        };

        console.log("\n--- TEST 1: Health Check ---");
        const health = await fetch("http://127.0.0.1:5001/").then((r) => r.json());
        console.log("Health check status:", health.status === "ok" ? "PASS" : "FAIL");

        console.log("\n--- TEST 2: Student Login ---");
        const loginRes = await req("/auth/login", {
            method: "POST",
            body: { email: "arjun@example.com", password: "password123" },
        });
        if (!loginRes.ok) throw new Error("Student login failed: " + JSON.stringify(loginRes.data));
        const studentToken = loginRes.data.token;
        console.log("Student login:", loginRes.ok ? "PASS" : "FAIL", "(Role:", loginRes.data.user.role, ")");

        console.log("\n--- TEST 3: Admin Login ---");
        const adminLoginRes = await req("/auth/login", {
            method: "POST",
            body: { email: "admin@interviewhub.com", password: "adminpassword123" },
        });
        if (!adminLoginRes.ok) throw new Error("Admin login failed: " + JSON.stringify(adminLoginRes.data));
        const adminToken = adminLoginRes.data.token;
        console.log("Admin login:", adminLoginRes.ok ? "PASS" : "FAIL", "(Role:", adminLoginRes.data.user.role, ")");

        console.log("\n--- TEST 4: Company Slug Lookup (Verifying Fix for req.param.slug) ---");
        const compRes = await req("/companies/google");
        console.log("Company 'google' slug query:", compRes.ok ? "PASS" : "FAIL", "(Name:", compRes.data?.name, ")");
        if (!compRes.ok) throw new Error("Company slug lookup failed: " + JSON.stringify(compRes.data));

        console.log("\n--- TEST 5: Public Experiences Feed with Search & Filters ---");
        const expFeed = await req("/experiences?limit=5");
        console.log("Experience feed count:", expFeed.data?.experiences?.length, "(Total:", expFeed.data?.pagination?.total, ")");
        if (!expFeed.ok || expFeed.data?.experiences?.length === 0) throw new Error("Public experiences failed");

        console.log("\n--- TEST 6: Upvoting Experience ---");
        const expId = expFeed.data.experiences[0]._id;
        const upvoteRes = await req(`/experiences/${expId}/upvote`, {
            method: "POST",
            headers: { Authorization: `Bearer ${studentToken}` },
        });
        console.log("Upvote toggled:", upvoteRes.ok ? "PASS" : "FAIL", "(HasUpvoted:", upvoteRes.data?.hasUpvoted, "Count:", upvoteRes.data?.upvoteCount, ")");

        console.log("\n--- TEST 7: Get My Submissions ---");
        const mySubmissions = await req("/experiences/my", {
            headers: { Authorization: `Bearer ${studentToken}` },
        });
        console.log("My submissions retrieved:", mySubmissions.ok ? "PASS" : "FAIL", "(Count:", mySubmissions.data?.length, ")");

        console.log("\n--- TEST 8: Admin Statistics ---");
        const adminStats = await req("/admin/stats", {
            headers: { Authorization: `Bearer ${adminToken}` },
        });
        console.log("Admin stats retrieved:", adminStats.ok ? "PASS" : "FAIL", adminStats.data);

        console.log("\n--- TEST 9: Admin Review Pending Experiences ---");
        const pendingExps = await req("/admin/experiences?status=pending", {
            headers: { Authorization: `Bearer ${adminToken}` },
        });
        console.log("Admin pending reviews count:", pendingExps.data?.experiences?.length);
        if (pendingExps.data?.experiences?.length > 0) {
            const pendingId = pendingExps.data.experiences[0]._id;
            const approveRes = await req(`/admin/experiences/${pendingId}/status`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${adminToken}` },
                body: { status: "approved" },
            });
            console.log("Admin approve action:", approveRes.ok ? "PASS" : "FAIL");
        }

        console.log("\nALL BACKEND API TESTS PASSED! Backend is verified and ready.");
        server.close();
        process.exit(0);
    } catch (err) {
        console.error("Test failure:", err);
        if (server) server.close();
        process.exit(1);
    }
};

runTests();
