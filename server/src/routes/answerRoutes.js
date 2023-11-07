import { Router } from "express";
import {
    addAnswer,
    deleteAnswer,
    getAllAnswers,
    getAnswerByUserID,
    voteAnswer,
    getAnswersByQuestionID,
} from "../controllers/answerController.js";

const answerRouter = new Router();

answerRouter.route("/").get(getAllAnswers).post(addAnswer).patch().delete();

answerRouter.route("/:answerID").get().post().patch().delete(deleteAnswer);

answerRouter.route("/:answerID/vote").get().post().patch(voteAnswer).delete();

answerRouter.route("/question/:questionID").get(getAnswersByQuestionID);

answerRouter.route("/user/:userID").get(getAnswerByUserID);

export default answerRouter;
