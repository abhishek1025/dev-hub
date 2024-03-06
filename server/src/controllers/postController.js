import mongoose from "mongoose";
import { POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Follower, Post, User, Vote } from "../schemaModels/model.js";
import ApiFeatures from "../utils/apiFeatures.js";
import { deleteFile } from "../utils/deleteFile.js";
import { voteServices } from "../services/index.js";

// POST /posts
export const addPost = asyncErrorHandler(async (req, res) => {
    const postDetails = req.body.postDetails;
    const coverImg = req?.file?.filename;

    console.log(postDetails, coverImg);

    if (!postDetails || !coverImg) {
        throwError({
            message: "Post details and cover image are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    // Parsing string to object
    const _postDetails = JSON.parse(postDetails);

    const isThereAllDetails = ["mentorID", "title", "content"].every((prop) => {
        return _postDetails[prop] !== undefined;
    });

    if (!isThereAllDetails) {
        throwError({
            message: "All the fields are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!mongoose.isValidObjectId(_postDetails.mentorID)) {
        throwError({
            message: "Invalid User ID",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const mentor = await User.findOne({
        _id: _postDetails.mentorID,
        role: "mentor",
    });

    if (!mentor) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User does not exist",
        });
    }

    const post = new Post({
        mentor: _postDetails.mentorID,
        title: _postDetails.title,
        coverImg,
        content: _postDetails.content,
    });

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        mentor.points += POINTS_CRITERIA.addPost;

        await Promise.all([post.save(), mentor.save()]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Post is added successfully",
    });
});

// GET all posts
export const getAllPosts = asyncErrorHandler(async (req, res) => {
    const getPostQuery = Post.find()
        .populate({
            path: "mentor",
            select: "name userImg",
        })
        .sort({ createdAt: -1 });

    // For pagination
    const apiFeature = new ApiFeatures(getPostQuery, req.query).paginate();

    const posts = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: posts,
        message: "All post are fetched successfully",
    });
});

// GET /posts/mentor/:mentorID
// get posts by mentor id (only mentor can post in this platform)
// Mentor is also a user
export const getPostsByMentorID = asyncErrorHandler(async (req, res) => {
    const mentorID = req.params.mentorID;

    if (!mongoose.isValidObjectId(mentorID)) {
        throwError({
            message: "User does not exist",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const mentor = await User.findById(mentorID);

    if (!mentor) {
        throwError({
            message: "User does not exist",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const getPostQuery = Post.find({ mentor: mentorID }).sort({
        createdAt: -1,
    });

    // For pagination
    const apiFeature = new ApiFeatures(getPostQuery, req.query).paginate();

    const posts = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: posts,
        message: "All post as per author are fetched successfully",
    });
});

// GET /posts/:postID
export const getPostByID = asyncErrorHandler(async (req, res) => {
    const postID = req.params.postID;

    if (!mongoose.isValidObjectId(postID)) {
        throwError({
            message: "Invalid Post ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const post = await Post.findById(postID).populate({
        path: "mentor",
        select: "name userImg",
    });

    if (!post) {
        throwError({
            message: "Post not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: post,
        message: "Post details is fetched successfully",
    });
});

// PATCH /posts/:postID
export const updatePostDetails = asyncErrorHandler(async (req, res) => {
    const postID = req.params.postID;
    const newPostDetails = req.body.postDetails;
    const newCoverImg = req?.file?.filename;

    if (!mongoose.isValidObjectId(postID)) {
        throwError({
            message: "Invalid post ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!newPostDetails) {
        throwError({
            message: "Post Details are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const _newPostDetails = JSON.parse(newPostDetails);

    if (!_newPostDetails || Object.values(_newPostDetails).length === 0) {
        throwError({
            message: "Post Details are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const post = await Post.findById(postID);

    if (!post) {
        throwError({
            message: "Post not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (newCoverImg) {
        deleteFile(post.coverImg);
        _newPostDetails.coverImg = newCoverImg;
    }

    Object.assign(post, _newPostDetails);

    await post.save();

    sendSuccessResponse({
        res,
        message: "Post details are updated successfully",
    });
});

// DELETE /posts/:postID
export const deletePost = asyncErrorHandler(async (req, res) => {
    const postID = req.params.postID;

    if (!mongoose.isValidObjectId(postID)) {
        throwError({
            message: "Invalid post ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const post = await Post.findByIdAndDelete(postID);

        if (!post) {
            throwError({
                message: "Post not found",
                statusCode: HttpStatus.NOT_FOUND,
            });
        }

        //delete cover img
        deleteFile(post.coverImg);

        //Decrease the points of the user
        await User.findByIdAndUpdate(post.user, {
            $inc: { points: POINTS_CRITERIA.deletePost },
        });
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Post deleted successfully",
    });
});

// GET /posts/user/:userID/following-mentors
// Post of mentor to whom users are following.
export const getFollowingMentorsPost = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            message: "Invalid User ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    // Fetching mentors ID to whom the user is following
    const followingMentors = await Follower.find({ follower: userID });

    // Mapping the follower object into the array of mentor ID only
    const followingMentorsID = followingMentors.map(
        (follower) => follower.mentor
    );

    const getPostQuery = Post.find({
        mentor: { $in: followingMentorsID },
    })
        .sort({
            createdAt: -1,
        })
        .populate({
            path: "mentor",
            select: "name userImg",
        });

    // For pagination
    const apiFeature = new ApiFeatures(getPostQuery, req.query).paginate();

    const posts = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: posts,
        message: "All post of following mentors are fetched successfully",
    });
});

// POST /posts/:postID/vote
export const votePost = asyncErrorHandler(async (req, res) => {
    const { postID } = req.params;
    const { votingStatus, userID } = req.body;

    if (!votingStatus) {
        throwError({
            message: "Upvote or downvote is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (
        !mongoose.isValidObjectId(postID) ||
        !mongoose.isValidObjectId(userID)
    ) {
        throwError({
            message: "Invalid Post ID or User ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const [post, user] = await Promise.all([
        Post.findById(postID),
        User.findById(userID),
    ]);

    if (!post || !user) {
        throwError({
            message: "Post or User not found",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (post.mentor.toString() === userID) {
        throwError({
            message: "You cannot vote your own post",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const vote = await Vote.findOne({
        user: userID,
        docID: postID,
        doc: "Post",
    });

    if (vote && vote.votingStatus === votingStatus) {
        await voteServices.removeVote({ vote, doc: post, user });

        sendSuccessResponse({
            res,
            message: "Vote is Removed successfully",
        });
        return;
    }

    if (vote) {
        await voteServices.updateVotingStatus({
            vote,
            votingStatus,
            doc: post,
            authorID: post.mentor.toString(),
        });

        sendSuccessResponse({
            res,
            message: "Vote is Updated successfully",
        });
        return;
    }

    await voteServices.createVote({
        doc: post,
        docName: "Post",
        docID: postID,
        user,
        post,
        votingStatus,
        authorID: post.mentor.toString(),
    });

    sendSuccessResponse({
        res,
        message: "Vote is added successfully",
    });

    return;
});

// GET /posts/:postID/check-vote/:userID
export const checkVotingStatus = asyncErrorHandler(async (req, res) => {
    const { userID, postID } = req.params;

    if (
        !mongoose.isValidObjectId(postID) ||
        !mongoose.isValidObjectId(userID)
    ) {
        throwError({
            message: "Invalid Post ID or User ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const vote = await Vote.findOne({
        user: userID,
        docID: postID,
        doc: "Post",
    });

    sendSuccessResponse({
        res,
        data: {
            hasVoted: !!vote,
            votingStatus: vote?.votingStatus,
        },
        message: "Voting status checked",
    });
});
