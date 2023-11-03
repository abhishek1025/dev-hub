import mongoose from "mongoose";
import userSchema from "./schemas/userSchema.js";
import expiredTokenStoreSchema from "./schemas/expiredTokenStoreSchema.js";
import questionSchema from "./schemas/questionSchema.js";
import tagSchema from "./schemas/tagSchema.js";
import bookmarkSchema from "./schemas/bookmarkSchema.js";
import answerSchema from "./schemas/answerSchema.js";

export const User = mongoose.model("User", userSchema);

export const ExpiredTokenStore = mongoose.model(
    "ExpiredTokenStore",
    expiredTokenStoreSchema
);
export const Question = mongoose.model("Question", questionSchema);
export const Tag = mongoose.model("Tag", tagSchema);
export const Bookmark = mongoose.model("Bookmark", bookmarkSchema);
export const Answer = mongoose.model("Answer", answerSchema);