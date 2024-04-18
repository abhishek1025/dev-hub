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
        viewsCount: {
            type: Number,
            default: 0,
        },
        upVotes: {
            type: Number,
            default: 0,
        },
        downVotes: {
            type: Number,
            default: 0,
        },
        score: {
            type: Number,
            default: 0,
        },
        tags: {
            type: [String],
            default: [],
        },
    },
    { timestamps: true }
);

postSchema.index({ title: "text", content: "text", tags: "text" });

postSchema.pre("save", async function (next) {
    if (!this.isModified("views")) {
        return next();
    }
    this.viewsCount = this.views?.length || 0;
    next();
});

export default postSchema;
