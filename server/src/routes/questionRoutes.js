import { Router } from "express";
import {
    addQuestion,
    checkVotingStatus,
    deleteQuestion,
    getAllQuestions,
    getQuestionByID,
    getQuestionsByUser,
    getTopUpVotedQuestion,
    recordQuestionViews,
    updateQuestion,
    updateTheQuestionStatus,
    voteQuestion,
} from "../controllers/questionController.js";

import { authenticateToken } from "../middlewares/auth.js";

const questionRouter = new Router();

questionRouter
    .route("/")
    .get(getAllQuestions)
    .post(addQuestion)
    .patch()
    .delete();

questionRouter.route("/views").patch(recordQuestionViews);

questionRouter.route("/top-questions").get(getTopUpVotedQuestion);

questionRouter.route("/user/:userID").get(getQuestionsByUser);

questionRouter
    .route("/:questionID/change-status")
    .patch(updateTheQuestionStatus);

questionRouter.route("/:questionID/vote").post(voteQuestion);

questionRouter
    .route("/:questionID/check-vote/:userID")
    .get(authenticateToken, checkVotingStatus);

questionRouter
    .route("/:questionID")
    .get(getQuestionByID)
    .post()
    .patch(authenticateToken, updateQuestion)
    .delete(deleteQuestion);

export default questionRouter;
