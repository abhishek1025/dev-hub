import mongoose, { Schema } from "mongoose";

const eventSchema = new Schema(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        eventName: {
            type: String,
            required: true,
        },
        startDate: {
            type: Date,
            required: true,
        },
        endDate: {
            type: Date,
            required: true,
        },
        registrationEndDate: {
            type: Date,
            required: true,
        },
        eventType: {
            type: String,
            required: true,
        },
        eventFormat: {
            type: String,
            enum: ["Online", "Offline"],
            required: true,
        },
        eventURL: {
            type: String,
            required: true,
        },
        eventImage: {
            type: String,
            required: true,
        },

        organizer: {
            type: String,
            required: true,
        },
        organizerEmail: { type: String, required: true },
        organizerPhoneNumber: { type: String, required: true },

        location: {
            type: String,
        },
        price: {
            type: Number,
            default: 0,
        },
        tags: {
            type: [String],
            required: true,
        },
    },
    { timestamps: true }
);

export default eventSchema;
