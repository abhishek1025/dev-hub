import mongoose from "mongoose";

const tagSchema = new mongoose.Schema(
    {
        tagName: {
            type: String,
            unique: true,
            uppercase: true,
            required: [true, "Tag name is required"],
        },
        count: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

export default tagSchema;
