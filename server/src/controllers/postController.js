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
import { updateUserRole, voteServices } from "../services/index.js";

// POST /posts
export const addPost = asyncErrorHandler(async (req, res) => {
    const postDetails = req.body.postDetails;
    const coverImg = req?.file?.filename;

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

    const getPostQuery = Post.find({ mentor: mentorID }).populate({
        path: "mentor",
        select: "name userImg",
    });

    // For pagination
    const apiFeature = new ApiFeatures(getPostQuery, req.query)
        .paginate()
        .sort();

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
    const searchText = req.query.search;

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

    let getPostQuery;

    if (searchText) {
        getPostQuery = Post.find({
            $and: [
                { mentor: { $in: followingMentorsID } },
                { $text: { $search: searchText } },
            ],
        })
            .sort({
                score: -1,
            })
            .populate({
                path: "mentor",
                select: "name userImg",
            });
    } else {
        getPostQuery = Post.find({
            mentor: { $in: followingMentorsID },
        })
            .sort({
                score: -1,
            })
            .populate({
                path: "mentor",
                select: "name userImg",
            });
    }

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
        await voteServices.removeVote({
            vote,
            doc: post,
            voterID: user._id,
            authorID: post.mentor.toString(),
        });

        sendSuccessResponse({
            res,
            message: "Vote is Removed successfully",
        });

        updateUserRole(userID, post.mentor.toString());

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

        updateUserRole(userID, post.mentor.toString());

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

    updateUserRole(userID, post.mentor.toString());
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

// POST /posts/views
export const recordPostViews = asyncErrorHandler(async (req, res) => {
    const { userID, postID } = req.body;

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(postID)
    ) {
        throwError({
            message: "User ID or Post ID is missing or not valid.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    let [user, post] = await Promise.all([
        User.findById(userID),
        Post.findById(postID),
    ]);

    if (userID === post.mentor.toString()) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "You cannot view your own post",
        });
    }

    if (!user || !post) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "Post or User not found",
        });
    }

    if (post.views.includes(userID)) {
        throwError({
            statusCode: HttpStatus.CONFLICT,
            message: "Views is already recorded for this post.",
        });
    }

    if (post.views) {
        post.views.push(userID);
    } else {
        post.views = [userID];
    }

    await post.save();

    sendSuccessResponse({
        res,
        message: "Question views are recorded successfully.",
    });
});

// GET /posts/trending-posts
export const getTrendingPosts = asyncErrorHandler(async (req, res) => {
    const trendingDuration = req.query?.duration || "weekly";

    const currentDate = new Date();
    let prevDate = new Date();

    if (trendingDuration === "weekly") {
        prevDate.setDate(prevDate.getDate() - 7);
    }

    if (trendingDuration === "monthly") {
        // Set the time to 12 AM
        prevDate.setHours(0, 0, 0, 0);
        prevDate.setDate(1);
    }

    if (trendingDuration === "yearly") {
        // Set the date to the first day of the current month
        prevDate.setDate(1);
        // Set the time to 12 AM
        prevDate.setHours(0, 0, 0, 0);
    }

    const trendingPosts = await Post.find({
        createdAt: {
            $lte: currentDate,
            $gte: prevDate,
        },
    })
        .select("title views viewsCount")
        .sort({ viewsCount: -1 })
        .populate({
            path: "mentor",
            select: "name userImg",
        });

    sendSuccessResponse({
        res,
        data: trendingPosts,
        message: "Trending posts are fetched successfully",
    });
});

// GET /posts/featured-mentor
export const getFeaturedMentors = asyncErrorHandler(async (req, res) => {
    const prevDate = new Date();
    prevDate.setHours(0, 0, 0, 0);
    prevDate.setDate(1);

    const featuredMentors = await Post.aggregate([
        {
            $match: {
                createdAt: {
                    $lt: new Date(),
                    $gt: prevDate,
                },
            },
        },
        {
            $group: {
                _id: "$mentor",
                postsCount: { $sum: 1 },
            },
        },
        {
            $lookup: {
                from: "users",
                localField: "_id",
                foreignField: "_id",
                as: "mentor",
            },
        },
        { $unwind: "$mentor" },
        { $sort: { postsCount: -1 } },
        { $limit: 5 },
        {
            $project: {
                "mentor.userImg": 1,
                "mentor.name": 1,
                "mentor._id": 1,
                postsCount: 1,
            },
        },
    ]);

    sendSuccessResponse({
        res,
        data: featuredMentors,
        message: "Featured mentors are fetched successfully",
    });
});
