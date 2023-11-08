import { Router } from "express";
import {
    getSavedQuestionByUserID,
    getSavedQuestions,
    removeSavedQuestion,
    saveQuestion,
    checkIfUserHasBookmarked,
} from "../controllers/savedQuestionController.js";

const savedQuestionRouter = Router();

savedQuestionRouter
    .route("/")
    .get(getSavedQuestions)
    .post(saveQuestion)
    .patch()
    .delete();

savedQuestionRouter
    .route("/:questionID/is-bookmarked/:userID")
    .get(checkIfUserHasBookmarked);

savedQuestionRouter.route("/user/:userID").get(getSavedQuestionByUserID);

savedQuestionRouter
    .route("/:questionID/user/:userID")
    .get()
    .delete(removeSavedQuestion);

export default savedQuestionRouter;
