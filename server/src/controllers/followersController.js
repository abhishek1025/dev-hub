import mongoose from "mongoose";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Follower, User } from "../schemaModels/model.js";
import { POINTS_CRITERIA } from "../config/config.js";
import { updateUserRole } from "../services/index.js";

// POST /users/follow
export const followMentor = asyncErrorHandler(async (req, res) => {
    const { mentorID, userID: followerID } = req.params;

    if (
        !mongoose.isValidObjectId(mentorID) &&
        !mongoose.isValidObjectId(followerID)
    ) {
        throwError({
            message: "Mentor ID and Follower ID are required",
        });
    }

    if (mentorID === followerID) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "You cannot follow yourself",
        });
    }

    const followerDetail = await Follower.findOne({
        mentor: mentorID,
        follower: followerID,
    });

    if (followerDetail) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "You are already following this user",
        });
    }

    const newFollower = new Follower({
        mentor: mentorID,
        follower: followerID,
    });

    const [mentor, follower] = await Promise.all([
        User.findById(mentorID),
        User.findById(followerID),
    ]);

    if (!mentor || !follower) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "Mentor or Follower not found",
        });
    }

    if (mentor.role !== "mentor") {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "You can only follow a mentor",
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        // Increasing the following an follower count
        mentor.followers += 1;
        follower.following += 1;

        // Increasing the points
        mentor.points += POINTS_CRITERIA.pointToMentorOnGainingFollower;
        follower.points += POINTS_CRITERIA.pointToUserOnFollowingMentor;

        await newFollower.save({ session });

        await Promise.all([
            mentor.save({ session }),
            follower.save({ session }),
        ]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "You have successfully followed the mentor",
    });

    updateUserRole(mentorID, followerID);
});

// DELETE /users/follow
export const unFollowMentor = asyncErrorHandler(async (req, res) => {
    const { mentorID, userID: followerID } = req.params;

    if (
        !mongoose.isValidObjectId(mentorID) &&
        !mongoose.isValidObjectId(followerID)
    ) {
        throwError({
            message: "Mentor ID and Follower ID are required",
        });
    }

    const [mentor, follower] = await Promise.all([
        User.findById(mentorID),
        User.findById(followerID),
    ]);

    if (!mentor || !follower) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "Mentor or Follower not found",
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const followerDetail = await Follower.findOneAndDelete({
            mentor: mentorID,
            follower: followerID,
        }).session(session);

        if (!followerDetail) {
            throwError({
                statusCode: HttpStatus.BAD_REQUEST,
                message: "You are not following this user",
            });
        }

        // Increasing the following an follower count
        mentor.followers -= 1;
        follower.following -= 1;

        mentor.points -= POINTS_CRITERIA.pointsDeductingOnUnFollow;
        follower.points -= POINTS_CRITERIA.pointsDeductingOnUnFollow;

        await Promise.all([
            mentor.save({ session }),
            follower.save({ session }),
        ]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "You have successfully unfollowed the mentor",
    });

    updateUserRole(mentorID, followerID);
});

// GET /users/:userID/following/:mentorID
export const checkIfUserIsFollowingMentor = asyncErrorHandler(
    async (req, res) => {
        const { mentorID, userID: followerID } = req.params;

        if (
            !mongoose.isValidObjectId(mentorID) ||
            !mongoose.isValidObjectId(followerID)
        ) {
            sendSuccessResponse({
                res,
                data: {
                    isUserFollowingMentor: false,
                },
            });

            return;
        }

        const follower = await Follower.findOne({
            mentor: mentorID,
            follower: followerID,
        });

        sendSuccessResponse({
            res,
            data: {
                isUserFollowingMentor: Boolean(follower),
            },
        });
    }
);

// GET /users/:userID/connections
export const getFollowersAndFollowing = asyncErrorHandler(async (req, res) => {
    const { userID } = req.params;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user ID",
        });
    }

    const [followers, following] = await Promise.all([
        // UserID will be in mentor field to get followers
        Follower.find({
            mentor: userID,
        }).populate({
            path: "follower",
            select: "name userImg",
        }),

        // UserID will be in follower field to get following
        Follower.find({
            follower: userID,
        }).populate({
            path: "mentor",
            select: "name userImg",
        }),
    ]);

    sendSuccessResponse({
        res,
        data: { followers, following },
    });
});
