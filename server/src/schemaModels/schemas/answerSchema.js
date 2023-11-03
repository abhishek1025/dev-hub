import { Schema } from "mongoose";

const answerSchema = new Schema(
    {
        question: {
            type: Schema.Types.ObjectId,
            required: [true, "Question is required"],
            ref: "Question",
        },
        user: {
            type: Schema.Types.ObjectId,
            required: [true, "User is required"],
            ref: "User",
        },
        ansExplanation: {
            type: String,
            required: [true, "Answer is required"],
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
    },
    {
        timestamps: true,
        toJson: { virtauls: true },
        toObject: { virtuals: true },
    }
);

answerSchema.virtual("votesCount").get(function () {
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

export default answerSchema;
