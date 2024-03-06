import { Schema } from "mongoose";

const postSchema = new Schema(
    {
        mentor: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User is required"],
        },
        title: {
            type: String,
            required: [true, "Post is required"],
        },
        coverImg: {
            type: String,
            required: [true, "Cover image is required"],
        },
        content: {
            type: String,
            required: [true, "Content is required"],
        },
        views: {
            type: [String],
            default: [],
        },
        upVotes: {
            type: Number,
            default: 0,
        },
        downVotes: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

export default postSchema;
