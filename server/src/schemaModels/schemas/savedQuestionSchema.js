import mongoose from "mongoose";

const savedQuestionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "User",
        },
        question: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Question",
        },
    },
    { timestamps: true }
);

export default savedQuestionSchema;
