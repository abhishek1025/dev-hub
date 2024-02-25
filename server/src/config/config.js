import { config } from "dotenv";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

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
    addEvent: 5,
};

const swaggerDefinition = {
    openapi: "3.0.0",
    info: {
        title: "My API",
        version: "1.0.0",
        description: "My API Description",
    },
};

const options = {
    swaggerDefinition,
    apis: ["./routes/*.js’"], // Path to the API routes in your Node.js application
};

export const swaggerSpec = swaggerJsdoc(options);
