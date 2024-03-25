import { Schema } from "mongoose";

const bookmarkSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Document type is required"],
        },

        docType: {
            type: String,
            enum: ["Question", "Post"],
            required: [true, "Document type is required"],
        },

        doc: {
            type: Schema.Types.ObjectId,
            refPath: "docType",
            required: [true, "Document type is required"],
        },
    },
    { timestamps: true }
);

export default bookmarkSchema;
