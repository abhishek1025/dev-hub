import { Router } from "express";
import {
    deleteEvent,
    getEventByID,
    getEvents,
    getEventsByUserID,
    postEvent,
    updateEvent,
} from "../controllers/eventController.js";
import upload from "../middlewares/fileUpload.js";

const eventRouter = new Router();

eventRouter
    .route("/")
    .post(upload.single("eventImg"), postEvent)
    .get(getEvents);

eventRouter.route("/user/:userID").get(getEventsByUserID);

eventRouter
    .route("/:eventID")
    .get(getEventByID)
    .patch(upload.single("eventImg"), updateEvent)
    .delete(deleteEvent);

export default eventRouter;
