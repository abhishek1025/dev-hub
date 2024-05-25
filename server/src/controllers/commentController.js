import { Comment, Post, User } from "../schemaModels/model.js";
import mongoose from "mongoose";
import { HttpStatus } from "../constant/constants.js";
import {
    sendSuccessResponse,
    asyncErrorHandler,
    throwError,
} from "../helpers/index.js";
import { POINTS_CRITERIA } from "../config/config.js";
import { sendMailOnPostingComment } from "../services/emailServices.js";

// POST /comments
export const addComment = asyncErrorHandler(async (req, res) => {
    const { content, postID } = req.body;
    const userID = req._id;

    if (!content || !userID || !postID) {
        throwError({
            message: "Content, user ID, and post ID are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(postID)
    ) {
        throwError({
            message: "Invalid user ID or post ID.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const [userExists, postExists] = await Promise.all([
        User.findById(userID),
        Post.findById(postID),
    ]);

    if (!userExists || !postExists) {
        throwError({
            message: "User or Post not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const comment = new Comment({ content, user: userID, post: postID });

    const postAuthor = await User.findById(postExists.mentor);

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        if (postAuthor) {
            postAuthor.points +=
                POINTS_CRITERIA.pointsToAuthorOnGettingCommentOnPost;
        }

        userExists.points += POINTS_CRITERIA.pointsToUserOnCommenting;

        await Promise.all([
            postAuthor.save(),
            userExists.save(),
            comment.save(),
        ]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Comment added successfully",
    });

    sendMailOnPostingComment({
        authorName: postAuthor.name,
        authorEmail: postAuthor.email,
        name: userExists.name,
        postID,
    });
});

// GET /comments
export const getAllComments = asyncErrorHandler(async (req, res) => {
    const comments = await Comment.find().populate({
        path: "user",
        select: "name email",
    });
    sendSuccessResponse({
        res,
        data: comments,
        message: "Comments retrieved successfully",
    });
});

// PUT /comments/:commentID
export const updateComment = asyncErrorHandler(async (req, res) => {
    const { commentID } = req.params;
    const { content } = req.body;

    if (!mongoose.isValidObjectId(commentID)) {
        throwError({
            message: "Invalid comment ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!content) {
        throwError({
            message: "Content is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const comment = await Comment.findById(commentID);

    if (!comment) {
        throwError({
            message: "Comment not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    comment.content = content;

    await comment.save();

    sendSuccessResponse({
        res,
        message: "Comment updated successfully",
    });
});

// DELETE /comments/:commentID
export const deleteComment = asyncErrorHandler(async (req, res) => {
    const { commentID } = req.params;

    if (!mongoose.isValidObjectId(commentID)) {
        throwError({
            message: "Invalid comment ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const comment = await Comment.findByIdAndDelete(commentID);

        if (!comment) {
            throwError({
                message: "Comment not found",
                statusCode: HttpStatus.NOT_FOUND,
            });
        }

        const [post, user] = await Promise.all([
            Post.findById(comment.post),
            User.findById(comment.user),
        ]);

        const postAuthor = await User.findById(post?.mentor);

        if (postAuthor) {
            postAuthor.points -=
                POINTS_CRITERIA.pointsToAuthorOnGettingCommentOnPost;
            await postAuthor.save();
        }

        if (user) {
            user.points += POINTS_CRITERIA.pointsToUserOnCommenting;
            await user.save();
        }
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Comment deleted successfully",
    });
});

// GET /comments/post/:postId
export const getCommentsByPostId = asyncErrorHandler(async (req, res) => {
    const { postID } = req.params;

    if (!mongoose.isValidObjectId(postID)) {
        throwError({
            message: "Invalid post ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const comments = await Comment.find({ post: postID }).populate({
        path: "user",
        select: "_id name email userImg",
    });

    sendSuccessResponse({
        res,
        data: comments,
        message: "Comments retrieved successfully",
    });
});
