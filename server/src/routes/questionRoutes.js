import { Router } from "express";
import {
    addQuestion,
    deleteQuestion,
    getAllQuestions,
    getQuestionByID,
    updateTheQuestionStatus,
    voteQuestion,
} from "../controllers/questionController.js";

const questionRouter = new Router();

questionRouter
    .route("/")
    .get(getAllQuestions)
    .post(addQuestion)
    .patch()
    .delete();

questionRouter
    .route("/:questionID")
    .get(getQuestionByID)
    .post()
    .patch()
    .delete(deleteQuestion);

questionRouter.route("/:questionID/change-status").patch(updateTheQuestionStatus);

questionRouter.route("/:questionID/vote").patch(voteQuestion)

export default questionRouter;
