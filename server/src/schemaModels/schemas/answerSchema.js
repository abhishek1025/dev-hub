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
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

export default answerSchema;
