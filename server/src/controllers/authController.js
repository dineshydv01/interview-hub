import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const sendAuthResponse = (res, user, status = 200) => {
    res.status(status).json({
        token: generateToken(user._id),
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role.toLowerCase(),
            branch: user.branch || "",
            graduationYear: user.graduationYear || null,
            avatar: user.avatar || "",
        },
    });
};

// POST /api/auth/register
export const register = async (req, res, next) => {
    try {
        const { name, email, password, branch, graduationYear, role } = req.body;

        if (!name || !email || !password) {
            res.status(400);
            throw new Error("Name, email and password are required");
        }

        if (password.length < 6) {
            res.status(400);
            throw new Error("Password must be at least 6 characters");
        }

        const normalizedEmail = email.toLowerCase().trim();
        const exists = await User.findOne({ email: normalizedEmail });
        if (exists) {
            res.status(400);
            throw new Error("Email already registered");
        }

        // Only allow admin role if explicitly seeded or first user
        let userRole = "student";
        if (role && role.toLowerCase() === "admin") {
            const count = await User.countDocuments();
            if (count === 0) {
                userRole = "admin";
            }
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            role: userRole,
            branch: branch ? branch.trim() : "",
            graduationYear: graduationYear ? Number(graduationYear) : undefined,
        });

        sendAuthResponse(res, user, 201);
    } catch (err) {
        next(err);
    }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400);
            throw new Error("Email and password are required");
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail }).select("+password");
        if (!user || !(await user.matchPassword(password))) {
            res.status(401);
            throw new Error("Invalid email or password");
        }

        sendAuthResponse(res, user);
    } catch (err) {
        next(err);
    }
};

// GET /api/auth/me
export const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }
        res.json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role.toLowerCase(),
                branch: user.branch || "",
                graduationYear: user.graduationYear || null,
                avatar: user.avatar || "",
            },
        });
    } catch (err) {
        next(err);
    }
};

// PUT /api/auth/profile
export const updateProfile = async (req, res, next) => {
    try {
        const { name, branch, graduationYear, avatar } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }

        if (name) user.name = name.trim();
        if (branch !== undefined) user.branch = branch.trim();
        if (graduationYear !== undefined) user.graduationYear = Number(graduationYear) || undefined;
        if (avatar !== undefined) user.avatar = avatar.trim();

        await user.save();

        res.json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role.toLowerCase(),
                branch: user.branch,
                graduationYear: user.graduationYear,
                avatar: user.avatar,
            },
        });
    } catch (err) {
        next(err);
    }
};

// PUT /api/auth/password
export const updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            res.status(400);
            throw new Error("Current and new passwords are required");
        }

        if (newPassword.length < 6) {
            res.status(400);
            throw new Error("New password must be at least 6 characters");
        }

        const user = await User.findById(req.user._id).select("+password");
        if (!user) {
            res.status(404);
            throw new Error("User not found");
        }

        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            res.status(400);
            throw new Error("Current password is incorrect");
        }

        user.password = newPassword;
        await user.save();

        res.json({ message: "Password updated successfully" });
    } catch (err) {
        next(err);
    }
};
