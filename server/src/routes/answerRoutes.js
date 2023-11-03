import { Router } from "express";
import {
    addAnswer,
    deleteAnswer,
    getAllAnswers,
    getAnswerByUserID,
    voteAnswer,
} from "../controllers/answerController.js";

const answerRouter = new Router();

answerRouter.route("/").get(getAllAnswers).post(addAnswer).patch().delete();

answerRouter.route("/:answerID").get().post().patch().delete(deleteAnswer);

answerRouter.route("/:answerID/vote").get().post().patch(voteAnswer).delete();

answerRouter
    .route("/user/:userID")
    .get(getAnswerByUserID)
    .post()
    .patch()
    .delete();

export default answerRouter;
