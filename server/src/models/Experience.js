import mongoose from "mongoose";

const roundSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["online-test", "technical", "hr", "group-discussion", "system-design", "managerial"],
            required: true,
        },
        duration: {
            type: Number, // in minutes
            min: [1, "Duration must be at least 1 minute"],
            default: 60,
        },
        difficulty: {
            type: Number,
            min: 1,
            max: 5,
            default: 3,
        },
        description: {
            type: String,
            trim: true,
        },
        questions: [
            {
                type: String,
                trim: true,
            },
        ],
    },
    { _id: false }
);

const experienceSchema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        role: {
            type: String,
            required: true,
            trim: true,
        },
        year: {
            type: Number,
            required: true,
        },
        offerType: {
            type: String,
            enum: ["intern", "fulltime"],
            required: true,
        },
        interviewType: {
            type: String,
            enum: ["on-campus", "off-campus"],
        },
        result: {
            type: String,
            enum: ["selected", "rejected", "waiting"],
            required: true,
        },
        overallDifficulty: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },
        rounds: {
            type: [roundSchema],
            validate: {
                validator: (v) => Array.isArray(v) && v.length > 0,
                message: "At least one round is required",
            },
        },
        tips: {
            type: String,
            trim: true,
        },
        isAnonymous: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending",
        },
        rejectionReason: {
            type: String,
            trim: true,
        },
        upvoteCount: {
            type: Number,
            default: 0,
        },
        upvotedBy: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            ],
            default: [],
        },
    },
    { timestamps: true }
);

experienceSchema.index({ status: 1, createdAt: -1 });
experienceSchema.index({ company: 1, status: 1, createdAt: -1 });
experienceSchema.index({ author: 1, createdAt: -1 });
experienceSchema.index({ role: "text", tips: "text", "rounds.questions": "text" });

export default mongoose.model("Experience", experienceSchema);
