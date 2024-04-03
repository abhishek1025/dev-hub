import { Router } from "express";
import {
    addAnswer,
    deleteAnswer,
    getAllAnswers,
    getAnswerByUserID,
    voteAnswer,
    getAnswersByQuestionID,
    checkVotingStatus,
    getAnswerByID,
    updateAnswer,
} from "../controllers/answerController.js";

const answerRouter = new Router();

answerRouter.route("/").get(getAllAnswers).post(addAnswer).patch().delete();

answerRouter
    .route("/:answerID")
    .get(getAnswerByID)
    .post()
    .patch(updateAnswer)
    .delete(deleteAnswer);

answerRouter.route("/:answerID/vote").get().post(voteAnswer).patch().delete();

answerRouter.route("/question/:questionID").get(getAnswersByQuestionID);

answerRouter.route("/user/:userID").get(getAnswerByUserID);

answerRouter.route("/:answerID/check-vote/:userID").get(checkVotingStatus);

export default answerRouter;
