import { mongoose } from "mongoose";
import { User, UserProfile } from "../schemaModels/model.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { HttpStatus } from "../constant/constants.js";
import { deleteFile } from "../utils/deleteFile.js";

// POST /user/user-profile/:userID
export const storeProfileDetails = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    const userImg = req?.file?.filename || req.body.userImg;

    let userInfo = req.body.userInfo;

    //   Checking if any info is missing
    const propertiesToCheck = [
        "profession",
        "bio",
        "education",
        "skills",
        "socialAccounts",
    ];

    // checking if user id is valid mongoose _id
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!userInfo) {
        throwError({
            message: "User info is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    // Parsing string to object
    userInfo = JSON.parse(userInfo);

    const hasAllProfileDetails = propertiesToCheck.every(
        (prop) => userInfo[prop] !== undefined
    );

    if (!hasAllProfileDetails) {
        throwError({
            message: "Please fill out all fields in the form.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const [user, _userProfile] = await Promise.all([
        User.findById(userID),
        UserProfile.findOne({
            user: userID,
        }),
    ]);

    if (_userProfile) {
        throwError({
            message: "User Profile already exists",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const userProfile = new UserProfile({
        user: userID,
        ...userInfo,
    });

    user.firstLogIn = false;
    user.userImg = userImg;

    const results = await Promise.all([userProfile.save(), user.save()]);

    console.log(results[1]);

    sendSuccessResponse({
        res,
        data: results[1],
        message: "Onboarding details are stored successfully",
    });
});

// PATCH /user/user-profile/:userID
export const updateUserProfileDetails = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    const newUserImg = req?.file?.filename || req.body.userImg;

    let userInfo = req.body.userInfo;

    // checking if user id is valid mongoose _id
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!userInfo) {
        throwError({
            message: "User info is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    // Parsing string to object
    userInfo = JSON.parse(userInfo);

    const [userProfile, user] = await Promise.all([
        UserProfile.findOne({ user: userID }),
        User.findById(userID),
    ]);

    if (!userProfile || !user) {
        throwError({
            message: "User or User Profile not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (newUserImg) {
        if (
            user.userImg &&
            user.userImg !== "null" &&
            user.userImg !== "undefined" &&
            !user.userImg.startsWith("https://")
        ) {
            // Deleting the previous user img
            deleteFile(user.userImg);
        }

        // Updating the user img
        userInfo.userImg = newUserImg;
    }

    user.userImg = userInfo.userImg;

    // Merging the initial user details with new updated details
    Object.assign(userProfile, userInfo);

    // Saving the updated user details
    const results = await Promise.all([userProfile.save(), user.save()]);

    sendSuccessResponse({
        res,
        data: results[1],
        message: "User Profile updated successfully",
    });
});

// GET /user/user-profiles?page=dashboard
export const getUserProfiles = asyncErrorHandler(async (req, res) => {
    const role = req.query.role || "";
    const searchText = req.query.search || "";
    const accountStatus = req.query.accountStatus || "";

    const page = req.query.page * 1 || 1;
    const limit = req.query.limit * 1 || 10;

    const skip = (page - 1) * limit;

    const aggregatePipeline = [
        {
            $match: {
                role: {
                    $ne: "admin",
                },
            },
        },
        {
            $lookup: {
                from: "userprofiles",
                localField: "_id",
                foreignField: "user",
                as: "userProfile",
            },
        },
        {
            $unwind: "$userProfile",
        },
        {
            $project: {
                "userProfile.skills": 1,
                "userProfile.profession": 1,
                userImg: 1,
                name: 1,
                email: 1,
                address: 1,
                role: 1,
                createdAt: 1,
                lastLogInDate: 1,
                accountStatus: 1,
                points: 1,
            },
        },
    ];

    if (role) {
        aggregatePipeline.unshift({
            $match: {
                role,
            },
        });
    }

    if (searchText) {
        aggregatePipeline.push({
            $match: {
                $or: [
                    { name: { $regex: searchText, $options: "i" } },
                    {
                        "userProfile.profession": {
                            $regex: searchText,
                            $options: "i",
                        },
                    },
                    {
                        "userProfile.skills": {
                            $regex: searchText,
                            $options: "i",
                        },
                    },
                ],
            },
        });
    }

    if (accountStatus) {
        aggregatePipeline.push({
            $match: {
                accountStatus,
            },
        });
    }

    // Gives the URL from where request is made
    const referer = req.get("Referer");

    if (referer && referer.endsWith("/community")) {
        aggregatePipeline.push({
            $match: {
                accountStatus: "active",
            },
        });
    }

    aggregatePipeline.push({
        $skip: skip,
    });

    aggregatePipeline.push({
        $limit: limit,
    });

    const users = await User.aggregate(aggregatePipeline);

    sendSuccessResponse({
        res,
        message: "User Profiles fetched successfully",
        data: users,
    });
});
