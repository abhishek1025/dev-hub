import { Schema } from "mongoose";
import { ROLE_ENUM } from "../../config/config.js";

const announcementSchema = new Schema(
    {
        subject: {
            type: String,
            required: true,
        },

        message: {
            type: String,
            required: true,
        },

        userType: {
            type: String,
            required: true,
            enum: ["all", ...ROLE_ENUM],
        },
    },
    {
        timestamps: true,
    }
);

export default announcementSchema;
