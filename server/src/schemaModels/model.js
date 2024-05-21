import mongoose from "mongoose";
import answerSchema from "./schemas/answerSchema.js";
import bookmarkSchema from "./schemas/bookmarkSchema.js";
import errorLogSchema from "./schemas/errorLogSchema.js";
import eventSchema from "./schemas/eventSchema.js";
import expiredTokenStoreSchema from "./schemas/expiredTokenStoreSchema.js";
import followerSchema from "./schemas/followerSchema.js";
import jobSchema from "./schemas/jobSchema.js";
import postSchema from "./schemas/postSchema.js";
import questionSchema from "./schemas/questionSchema.js";
import tagSchema from "./schemas/tagSchema.js";
import userProfileSchema from "./schemas/userProfileSchema.js";
import userSchema from "./schemas/userSchema.js";
import voteSchema from "./schemas/voteSchema.js";
import announcementSchema from "./schemas/announcementSchema.js";
import commentSchema from "./schemas/commentSchema.js";

export const User = mongoose.model("User", userSchema);
export const UserProfile = mongoose.model("UserProfile", userProfileSchema);
export const ExpiredTokenStore = mongoose.model(
    "ExpiredTokenStore",
    expiredTokenStoreSchema
);
export const Question = mongoose.model("Question", questionSchema);
export const Tag = mongoose.model("Tag", tagSchema);
export const Answer = mongoose.model("Answer", answerSchema);
export const Event = mongoose.model("Event", eventSchema);
export const Follower = mongoose.model("Follower", followerSchema);
export const Post = mongoose.model("Post", postSchema);
export const Vote = mongoose.model("Vote", voteSchema);
export const Job = mongoose.model("Job", jobSchema);
export const Bookmark = mongoose.model("Bookmark", bookmarkSchema);
export const ErrorLog = mongoose.model("ErrorLog", errorLogSchema);
export const Announcement = mongoose.model("Announcement", announcementSchema);
export const Comment = mongoose.model("Comment", commentSchema);