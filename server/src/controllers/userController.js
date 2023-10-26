import mongoose from "mongoose";
import { CLIENT_URL, FROM_EMAIL } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    throwError,
    sendSuccessResponse,
} from "../helpers/index.js";

import { ExpiredTokenStore, User } from "../schemaModels/model.js";
import { deleteFile, sendMail, generateAuthToken } from "../utils/index.js";

export const addUser = asyncErrorHandler(async (req, res) => {
    //Getting user img and user info
    let userImg = req.file.filename;
    let userInfo = req.body.user;

    if (!userImg) {
        throwError({
            message: "User Image is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!userInfo) {
        throwError({
            message: "User data is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    userInfo = JSON.parse(userInfo);

    //   Checking if any info is missing
    const propertiesToCheck = ["name", "email", "phoneNumber", "address"];

    if (propertiesToCheck.some((prop) => !userInfo[prop])) {
        throwError({
            message: "All fields are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    //   Checking is user already exists
    const isUserExists = await User.findOne({ email: userInfo.email });

    if (isUserExists) {
        // Deleting the user img
        deleteFile(userImg);
        throwError({
            message: "User already exists",
            statusCode: HttpStatus.CONFLICT,
        });
    }

    //   Storing user info
    let user = new User({ ...userInfo, userImg });

    // Generating token to for reset password
    const userInfoForToken = {
        fullName: user.fullName,
        email: user.email,
    };

    const authToken = generateAuthToken(userInfoForToken, "5min");

    // Sending mail to the user
    const mailMessage = {
        from: FROM_EMAIL,
        // Email or array of email
        to: userInfo.email,
        subject: "Account Created",
        // Mail Message should be here in html format
        html: `
    <html>
    <head>
      <title> Account Created</title>
    </head>
    <body>
      <h1></h1>
      <p>Your account has been successfully created</p>
      <p> <a href="${CLIENT_URL}/verification/${authToken}"> Click Here </a> to verify your email </p>
      <p> <b>Note:</b> The link will be expired in 15 minutes </p>
      <p>Best regards,<br>Your App Team</p>
    </body>
    </html>
  `,
    };

    const result = await Promise.allSettled([
        sendMail(mailMessage),
        user.save(),
    ]);

    user = result[1].value;
    let email = result[2];
    user.password = null;

    sendSuccessResponse({
        res,
        data: {
            email,
            user,
        },
        message: "User is added successfully",
    });
});

export const getAllUsers = asyncErrorHandler(async (req, res) => {
    const users = await User.find().sort({
        createdAt: -1,
    });

    sendSuccessResponse({
        res,
        data: users,
        message: "All users are fetched successfully",
    });
});

export const deleteUser = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    // checking if user id is valid mongoose _id
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const user = await User.findByIdAndDelete(userID);

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    // Deleting the user img
    deleteFile(user.userImg);

    sendSuccessResponse({
        res,
        message: "User is deleted successfully",
    });
});

export const updateUser = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    const newUserImg = req?.file?.filename;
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

    let user = await User.findById(userID);

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    // User details that cannot be updated
    const immutableProps = ["email", "isVerified", "points"];

    const hasUserInfoImmutableProps = immutableProps.some(
        (prop) => userInfo[prop]
    );

    if (hasUserInfoImmutableProps) {
        throwError({
            message: `${immutableProps.join(", ")} cannot be changed`,
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    // Making sure that email cannot be changed
    if (userInfo.email && user.email !== userInfo.email) {
    }

    // Updating profile img if new img comes
    if (newUserImg) {
        // Deleting the previous user img
        deleteFile(user.userImg);

        // Updating the user img
        user.userImg = newUserImg;
    }

    // Merging the initial user details with new updated details
    Object.assign(user, userInfo);

    // Saving the updated user details
    user = await user.save();

    sendSuccessResponse({
        res,
        data: user,
        message: "User details are updated successfully",
    });
});

export const getUserByID = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    // checking if user id is valid mongoose _id
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    let user = await User.findById(userID);

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: user,
        message: "User detail is fetched successfully",
    });
});

export const verifyUser = asyncErrorHandler(async (req, res) => {
    const { email } = req.user;
    const authToken = req.authToken;

    if (!email) {
        throwError({
            message: "User is not verified",
        });
    }

    const user = await User.findOne({ email: email });

    if (!user) {
        throwError({
            message: "user not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (user.isVerified) {
        sendSuccessResponse({
            res,
            message: "User has been verified already",
        });
        return;
    }

    user.isVerified = true;

    const tokenStore = new ExpiredTokenStore({ token: authToken });

    Promise.allSettled([tokenStore.save(), user.save()]);

    sendSuccessResponse({
        res,
        message: "User is verified successfully",
        statusCode: HttpStatus.OK,
    });
});

export const generateVerificationLink = asyncErrorHandler(async (req, res) => {
    const email = req.body.email;

    if (!email) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Email is required",
        });
    }

    const user = await User.findOne({ email: email });

    if (!user) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User not found",
        });
    }

    if (user.isVerified) {
        sendSuccessResponse({
            res,
            statusCode: HttpStatus.OK,
            message: "User is already verified, cannot send verification link",
        });
        return;
    }

    // Generating token to verify the user
    const authToken = generateAuthToken({ email }, "5min");

    // Sending mail to the user
    const mailMessage = {
        from: FROM_EMAIL,
        // Email or array of email
        to: email,
        subject: "User Verification Link",
        // Mail Message should be here in html format
        html: `
        <html>
        <head>
        <title> Account Created</title>
        </head>
        <body>
        <h1></h1>
        <p>Your account has been successfully created</p>
        <p> <a href="${CLIENT_URL}/verification/${authToken}"> Click Here </a> to verify your email </p>
        <p> <b>Note:</b> The link will be expired in 15 minutes </p>
        <p>Best regards,<br>Your App Team</p>
        </body>
    </html>
  `,
    };

    await sendMail(mailMessage);

    sendSuccessResponse({
        res,
        statusCode: HttpStatus.OK,
        message: "Verification link is sent to mail successfully",
    });
});
