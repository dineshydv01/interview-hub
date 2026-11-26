import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            res.status(401);
            throw new Error("Not authorized, no token provided");
        }

        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = await User.findById(decoded.id);
        if (!req.user) {
            res.status(401);
            throw new Error("User no longer exists");
        }

        next();
    } catch (err) {
        if (res.statusCode === 200) res.status(401);
        next(err);
    }
};

export const optionalAuth = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (header && header.startsWith("Bearer ")) {
            const token = header.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id);
        }
    } catch {
        // If token fails, continue as unauthenticated guest
        req.user = null;
    }
    next();
};

export const authorize = (...roles) => (req, res, next) => {
    if (!req.user) {
        res.status(401);
        return next(new Error("Not authorized, please log in"));
    }

    const userRole = req.user.role ? req.user.role.toLowerCase() : "";
    const normalizedRoles = roles.map((r) => r.toLowerCase());

    if (!normalizedRoles.includes(userRole)) {
        res.status(403);
        return next(new Error("Forbidden: insufficient permissions"));
    }
    next();
};
