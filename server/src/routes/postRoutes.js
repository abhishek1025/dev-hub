import { Router } from "express";
import {
    addPost,
    checkVotingStatus,
    deletePost,
    getAllPosts,
    getFollowingMentorsPost,
    getPostByID,
    getPostsByMentorID,
    updatePostDetails,
    votePost,
} from "../controllers/postController.js";
import upload from "../middlewares/fileUpload.js";

const postRouter = Router();

postRouter.route("/").get(getAllPosts).post(upload.single("coverImg"), addPost);

postRouter.route("/mentor/:mentorID").get(getPostsByMentorID);

postRouter.route("/user/:userID/following-mentor").get(getFollowingMentorsPost);

postRouter.route("/:postID/vote").post(votePost);

postRouter.route("/:postID/check-vote/:userID").get(checkVotingStatus);

postRouter
    .route("/:postID")
    .get(getPostByID)
    .patch(upload.single("coverImg"), updatePostDetails)
    .delete(deletePost);

export default postRouter;
