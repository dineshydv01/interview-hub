import mongoose from "mongoose";

export const FEEDBACK_CATEGORIES = [
    "General Feedback",
    "Bug Report",
    "Feature Request",
    "UI/Design Improvement",
    "Performance Issue",
    "Other",
];

export const FEEDBACK_STATUSES = ["pending", "reviewed", "resolved"];

const feedbackSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        category: {
            type: String,
            enum: FEEDBACK_CATEGORIES,
            required: [true, "Feedback category is required"],
        },
        rating: {
            type: Number,
            min: [1, "Rating must be between 1 and 5"],
            max: [5, "Rating must be between 1 and 5"],
            required: [true, "Overall rating is required"],
        },
        message: {
            type: String,
            required: [true, "Feedback message is required"],
            trim: true,
            minlength: [5, "Feedback message must be at least 5 characters"],
            maxlength: [2000, "Feedback message cannot exceed 2000 characters"],
        },
        suggestion: {
            type: String,
            trim: true,
            maxlength: [1000, "Suggestion cannot exceed 1000 characters"],
            default: "",
        },
        status: {
            type: String,
            enum: FEEDBACK_STATUSES,
            default: "pending",
        },
    },
    { timestamps: true }
);

feedbackSchema.index({ status: 1, createdAt: -1 });
feedbackSchema.index({ category: 1, rating: 1 });
feedbackSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Feedback", feedbackSchema);
