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

savedQuestionRouter.route("/user/check").get(checkIfUserHasBookmarked);

savedQuestionRouter.route("/user/:userID").get(getSavedQuestionByUserID);

savedQuestionRouter
    .route("/:savedQuestionID")
    .get()
    .delete(removeSavedQuestion);

export default savedQuestionRouter;
