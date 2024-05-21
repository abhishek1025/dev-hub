import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.js";
import {
    addComment,
    deleteComment,
    getAllComments,
    getCommentsByPostId,
    updateComment,
} from "../controllers/commentController.js";

const commentRouter = Router();

commentRouter
    .route("/")
    .post(authenticateToken, addComment)
    .get(getAllComments);

commentRouter
    .route("/:commentID")
    .patch(authenticateToken, updateComment)
    .delete(authenticateToken, deleteComment);

commentRouter.route("/post/:postID").get(getCommentsByPostId);

export default commentRouter;
