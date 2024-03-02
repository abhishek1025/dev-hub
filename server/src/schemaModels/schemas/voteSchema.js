import { Schema } from "mongoose";

const voteSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        required: [true, "User is required"],
        ref: "User",
    },
    votingStatus: {
        type: String,
    },
    doc: {
        type: String,
        enum: ["Answer", "Question", "Post"],
        required: [true, "Document is required"],
    },
    docID: {
        type: Schema.Types.ObjectId,
        required: [true, "Document ID is required"],
        refPath: "doc",
    },
});

export default voteSchema;
