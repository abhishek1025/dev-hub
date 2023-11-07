import { mongoose } from "mongoose";
import { Answer } from "../model.js";

const questionSchema = new mongoose.Schema(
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
            type: Number,
        },
        isQuestionClosed: {
            type: Boolean,
            default: false,
        },
        votes: [
            {
                votingStatus: String,
                user: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
            },
        ],
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

questionSchema.virtual("votesCount").get(function () {
    const upVotes = this.votes.filter(
        (vote) => vote.votingStatus === "upvote"
    ).length;
    const downVotes = this.votes.filter(
        (vote) => vote.votingStatus === "downvote"
    ).length;

    return {
        upVotes,
        downVotes,
    };
});

export default questionSchema;
