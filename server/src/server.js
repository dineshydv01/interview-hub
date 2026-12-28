import "dotenv/config";
import dns from "node:dns";
if (process.env.CUSTOM_DNS === "true") {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

import express from "express";
import cors from "cors";
import morgan from "morgan";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import experienceRoutes from "./routes/experienceRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

connectDB();

const app = express();

const clientOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/+$/, ""))
    .filter(Boolean);

const allowedOrigins = [
    ...clientOrigins,
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : origin;
            // Allow requests with no origin (curl, Postman, Render health checks)
            if (
                !normalizedOrigin ||
                allowedOrigins.includes(normalizedOrigin) ||
                process.env.NODE_ENV !== "production"
            ) {
                return callback(null, true);
            }
            callback(new Error("CORS policy violation: origin not allowed"));
        },
        credentials: true,
    })
);

app.use(express.json());
app.use(morgan("dev"));

app.get(["/", "/api/health"], (req, res) =>
    res.json({ message: "Interview Hub API running", status: "ok" })
);

app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/feedback", feedbackRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;
