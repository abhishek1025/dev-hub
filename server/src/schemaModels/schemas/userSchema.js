import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { categorizeUser } from "../../utils/index.js";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Full Name is required"],
        },
        status: String,
        summary: String,
        education: String,
        skills: Array,
        yearsOfWorkingExperience: Number,
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
        },
        address: {
            type: String,
            required: [true, "Address is required"],
        },
        userImg: String,
        password: {
            type: String,
            required: [true, "Password is required"],
            select: false,
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        firstLogIn: {
            type: Boolean,
            default: true,
        },
        OTP: {
            code: {
                type: String,
                default: "",
            },
            expiration: {
                type: String,
                default: "",
            },
        },
        points: {
            type: Number,
            default: 0,
        },
        socialAccounts: {
            github: String,
            linkedin: String,
            twitter: String,
            portfolio: String,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

userSchema.virtual("category").get(function () {
    return categorizeUser(this.points);
});

userSchema.virtual("isMentor").get(function () {
    return this.category === "Gold";
});

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        return next();
    }
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(this.password, salt);
    this.password = hashedPassword;
    next();
});

export default userSchema;
