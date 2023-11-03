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

export const ROLE_ENUM = ["admin", "doctor"];

export const TOKEN_COOKIE_NAME = "authToken";

export const POINTS_CRITERIA = {
    postQuestion: 20,
    postAnswer: 20,
    correctAnswer: 20,
    markCorrectAnswer: 5,
    vote: 1,
    upvote: 10,
    addTag: 2,
    postEvent: 20,
    downvote: -3,
    deleteAnswer: -5, // Per vote
    deleteQuestion: -7, // Per ans
    removeVote: -5,
};
