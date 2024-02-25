import { Schema } from "mongoose";
import { Answer } from "../model.js";

const questionSchema = new Schema(
    {
        questionTitle: {
            type: "string",
            required: [true, "Question title is required"],
        },
        explanation: {
            type: "string",
            required: [true, "Question Explanation is required"],
        },
        tags: {
            type: [String],
            required: [true, "Question tags are required"],
        },
        views: {
            type: [String],
            default: [],
        },
        isQuestionClosed: {
            type: Boolean,
            default: false,
        },
        upVotes: {
            type: Number,
            default: 0,
        },
        downVotes: {
            type: Number,
            default: 0,
        },
        votes: [
            {
                votingStatus: String,
                user: {
                    type: Schema.Types.ObjectId,
                    ref: "User",
                },
            },
        ],
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        answerCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default questionSchema;
