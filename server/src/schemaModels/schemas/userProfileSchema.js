import mongoose, { Schema } from "mongoose";

const userProfileSchema = new Schema(
    {
        user: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            required: true,
        },
        profession: {
            type: String,
        },
        bio: {
            type: String,
            maxLength: 200,
        },
        education: {
            type: String,
        },
        skills: {
            type: [String],
        },
        yearsOfWorkingExperience: {
            type: Number,
        },
        userImg: {
            type: String,
        },
        socialAccounts: {
            github: String,
            linkedin: String,
            twitter: String,
            portfolio: String,
        },
    },
    { timestamps: true }
);

export default userProfileSchema;
