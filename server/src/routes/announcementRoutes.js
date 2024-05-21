import { Router } from "express";
import {
    getAnnouncements,
    postAnnouncement,
} from "../controllers/announcementController.js";
import { authenticateToken } from "../middlewares/auth.js";

const announcementRouter = Router();

announcementRouter
    .route("/")
    .get(getAnnouncements)
    .post(postAnnouncement)
    .patch()
    .delete();

export default announcementRouter;
