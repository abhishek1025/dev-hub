import { config } from "dotenv";

config();

export const PORT = process.env.PORT || 8000;
export const DB_URL = process.env.DB_URL;

export const API_VERSION = process.env.API_VERSION;

export const SECRET_KEY = process.env.SECRET_KEY;
export const TOKEN_EXPIRE_IN = process.env.TOKEN_EXPIRE_IN || "365d";

export const FROM_EMAIL = process.env.FROM_EMAIL;
export const FROM_EMAIL_PASS = process.env.FROM_EMAIL_PASS;

export const CLIENT_URL = process.env.CLIENT_URL;

export const STATIC_FOLDER = "./public";

export const ROLE_ENUM = ["admin", "user", "mentor"];

export const TOKEN_COOKIE_NAME = "authToken";

export const POINTS_CRITERIA = {
    postQuestion: 20,
    postAnswer: 20,
    postEvent: 15,
    addPost: 15,
    deletePost: -20,
    upvote: 10, // to author
    downvote: -5, // to author
    vote: 1, // to voter
    removeVote: -5, // to voter
    addTag: 2,
    pointToUserOnFollowingMentor: 10, // to the follower for following a mentor
    pointToMentorOnGainingFollower: 5, // to the mentor for being followed by a user
    pointsDeductingOnUnFollow: 2, // to the follower and mentor for unfollowing a mentor
    pointsToAuthorOnGettingCommentOnPost: 10,
    pointsToUserOnCommenting: 5,
};

export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;