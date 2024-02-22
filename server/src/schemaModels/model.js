import mongoose from "mongoose";
import answerSchema from "./schemas/answerSchema.js";
import savedQuestionSchema from "./schemas/savedQuestionSchema.js";
import expiredTokenStoreSchema from "./schemas/expiredTokenStoreSchema.js";
import questionSchema from "./schemas/questionSchema.js";
import tagSchema from "./schemas/tagSchema.js";
import userSchema from "./schemas/userSchema.js";
import userProfileSchema from "./schemas/userProfileSchema.js";

export const User = mongoose.model("User", userSchema);
export const UserProfile = mongoose.model("UserProfile", userProfileSchema);
export const ExpiredTokenStore = mongoose.model(
    "ExpiredTokenStore",
    expiredTokenStoreSchema
);
export const Question = mongoose.model("Question", questionSchema);
export const Tag = mongoose.model("Tag", tagSchema);
export const SavedQuestion = mongoose.model(
    "SavedQuestion",
    savedQuestionSchema
);
export const Answer = mongoose.model("Answer", answerSchema);
