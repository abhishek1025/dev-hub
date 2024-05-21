import { Router } from "express";
import {
    addPost,
    checkVotingStatus,
    deletePost,
    getAllPosts,
    getFeaturedMentors,
    getFollowingMentorsPost,
    getPostByID,
    getPostsByMentorID,
    getTrendingPosts,
    recordPostViews,
    updatePostDetails,
    votePost,
} from "../controllers/postController.js";
import upload from "../middlewares/fileUpload.js";
import { authenticateToken } from '../middlewares/auth.js';

const postRouter = Router();

postRouter.route("/").get(getAllPosts).post(upload.single("coverImg"), addPost);

postRouter.route("/mentor/:mentorID").get(getPostsByMentorID);

postRouter.route("/user/:userID/following-mentor").get(authenticateToken, getFollowingMentorsPost);

postRouter.route("/views").post(recordPostViews);

postRouter.route("/trending-posts").get(getTrendingPosts);

postRouter.route("/featured-mentors").get(getFeaturedMentors);

postRouter.route("/:postID/vote").post(votePost);

postRouter.route("/:postID/check-vote/:userID").get(checkVotingStatus);

postRouter
    .route("/:postID")
    .get(getPostByID)
    .patch(upload.single("coverImg"), updatePostDetails)
    .delete(deletePost);

export default postRouter;
