import express from "express";
import userRouter from "./userRoutes.js";
import authRouter from "./authRoutes.js";
import questionRouter from "./questionRoutes.js";
import tagRouter from "./tagRoutes.js";
import answerRouter from "./answerRoutes.js";
import eventRouter from "./eventRoutes.js";
import postRouter from "./postRoutes.js";
import jobRouter from "./jobRoutes.js";
import bookmarkRouter from "./bookmarkRoutes.js";
import dashboardDataRouter from "./dashboardDataRoutes.js";
import errorLogsRouter from "./errorLogsRoutes.js";
import searchRouter from "./searchRoutes.js";
import announcementRouter from "./announcementRoutes.js";
import commentRouter from "./commentRoutes.js";

const apiRouter = express.Router();

const apiRoutes = [
    {
        router: userRouter,
        path: "/users",
    },
    {
        router: authRouter,
        path: "/auth",
    },
    {
        router: questionRouter,
        path: "/questions",
    },
    {
        router: answerRouter,
        path: "/answers",
    },
    {
        router: tagRouter,
        path: "/tags",
    },

    {
        router: eventRouter,
        path: "/events",
    },
    {
        router: postRouter,
        path: "/posts",
    },
    {
        router: jobRouter,
        path: "/jobs",
    },

    {
        router: bookmarkRouter,
        path: "/bookmarks",
    },

    {
        router: dashboardDataRouter,
        path: "/dashboard",
    },
    {
        router: errorLogsRouter,
        path: "/error-logs",
    },
    {
        router: searchRouter,
        path: "/search",
    },
    {
        router: announcementRouter,
        path: "/announcements",
    },
    {
        router: commentRouter,
        path: "/comments",
    },
];

apiRoutes.forEach((route) => apiRouter.use(route.path, route.router));

export default apiRouter;
