import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import { categorizeUser } from "../../utils/index.js";
import { ROLE_ENUM } from "../../config/config.js";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Full Name is required"],
        },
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
        password: {
            type: String,
            required: [true, "Password is required"],
            select: false,
        },
        isVerified: {
            type: Boolean,
            default: false,
            select: false,
        },
        firstLogIn: {
            type: Boolean,
            default: true,
            select: false,
        },
        OTP: {
            type: {
                code: {
                    type: String,
                    default: "",
                },
                expiration: {
                    type: String,
                    default: "",
                },
            },
            select: false,
        },
        points: {
            type: Number,
            default: 0,
        },
        role: {
            type: String,
            enum: ROLE_ENUM,
            enum: {
                values: ROLE_ENUM,
                message: `{VALUE} is not supported for the role`,
            },
            default: "user",
        },
        lastLogInDate: {
            type: Date,
            select: false,
        },
        userImg: {
            type: String,
        },
        following: {
            type: Number,
            default: 0,
        },
        followers: {
            type: Number,
            default: 0,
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
