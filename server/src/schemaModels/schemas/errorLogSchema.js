import { Schema } from "mongoose";

const errorLogSchema = new Schema(
    {
        message: {
            type: String,
            required: true,
        },
        stack: {
            type: String,
            required: true,
        },
        path: {
            type: String,
            required: true,
        },
        method: {
            type: String,
            required: true,
            enum: ["GET", "POST", "PUT", "DELETE", "PATCH"],
        },
        statusCode: {
            type: Number,
            required: true,
        },
        body: {
            type: Schema.Types.Mixed,
            required: false,
        },
    },
    {
        timestamps: true,
    }
);

export default errorLogSchema;
