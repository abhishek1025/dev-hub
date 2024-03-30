import mongoose from "mongoose";
import { CLIENT_URL, FROM_EMAIL } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    throwError,
    sendSuccessResponse,
} from "../helpers/index.js";

import {
    Answer,
    ExpiredTokenStore,
    Question,
    User,
    UserProfile,
} from "../schemaModels/model.js";
import { deleteFile, sendMail, generateAuthToken } from "../utils/index.js";
import { emailServices } from "../services/index.js";

// POST /users
export const addUser = asyncErrorHandler(async (req, res) => {
    //Getting user img and user info
    const userInfo = req.body;

    if (!userInfo) {
        throwError({
            message: "Please provide all the required information.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    //   Checking if any info is missing
    const propertiesToCheck = ["name", "email", "address", "password"];

    if (propertiesToCheck.some((prop) => !userInfo[prop])) {
        throwError({
            message: "Please fill out all fields in the form.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    //   Checking is user already exists
    const isUserExists = await User.findOne({ email: userInfo.email });

    if (isUserExists) {
        throwError({
            message:
                "This email is already associated with an existing account. Please use a different email address.",
            statusCode: HttpStatus.CONFLICT,
        });
    }

    //   Storing user info
    let user = new User({ ...userInfo });

    // Generating token to for reset password
    const userInfoForToken = {
        fullName: user.fullName,
        email: user.email,
    };

    const authToken = generateAuthToken(userInfoForToken, "5min");

    const mailMessage = {
        from: FROM_EMAIL,
        // Email or array of email
        to: userInfo.email,
        subject: "Verify Your Email to Activate Your Account",
        // Mail Message should be here in html format
        html: `
        <html>
        <head>
            <title>Welcome to DevHub!</title>
            <style>
                .verify-btn{
                    margin:30px 0;
                }
                .verify-btn a {
                    color: #ffffff; 
                    background-color: #007bff; 
                    padding: 10px 20px; 
                    text-decoration: none; border-radius: 20px; 
                }
            </style>
        </head>
        <body>
            <h2>
            Welcome to DevHub!</h2>
            <p>Hi there,</p>
            <p>We're excited to have you on board! To get started with DevHub, you just need to verify your email address.</p>
            <p class="verify-btn" ><a href="${CLIENT_URL}/verification?verificationToken=${authToken}" >Verify Email</a></p>
            <p>Please note, this verification link will expire in <strong>5 minutes</strong>. If you didn't request this, you can safely ignore this email.</p>
            <p>If you're having trouble clicking the "Verify Email Now" button, copy and paste the URL below into your web browser:</p>
            <p><a href="${CLIENT_URL}/verification?verificationToken=${authToken}">${CLIENT_URL}/verification?verificationToken=${authToken}</a></p>
            <p>Need help? Feel free to <a href="mailto:${FROM_EMAIL}">contact our support team</a>.</p>
            <p>Best regards,<br>The DevHub Team</p>
        </body>
        </html>
  `,
    };

    const result = await Promise.allSettled([
        sendMail(mailMessage),
        user.save(),
    ]);

    user = result[1].value;

    sendSuccessResponse({
        res,
        data: user,
        message:
            "Your account has been created successfully, please check your email for verification",
    });
});

// GET /users
export const getAllUsers = asyncErrorHandler(async (req, res) => {
    const users = await User.find().select("-OTP").sort({
        createdAt: -1,
    });

    sendSuccessResponse({
        res,
        data: users,
        message: "All users are fetched successfully",
    });
});

// DELETE /users/:userID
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

    if (user.userImg && !user.userImg.startsWith("https://")) {
        // Deleting the user img
        deleteFile(user.userImg);
    }

    sendSuccessResponse({
        res,
        message: "User is deleted successfully",
    });
});

// PATCH /users/:userID
export const updateUser = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    const userInfo = req.body;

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

// GET /users/:userID
export const getUserByID = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    // checking if user id is valid mongoose _id
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const [user, userProfile, questionsCount, answersCount] = await Promise.all(
        [
            User.findById(userID),
            UserProfile.findOne({ user: userID }, { _id: false }),
            Question.findOne({ user: userID }).countDocuments(),
            Answer.findOne({ user: userID }).countDocuments(),
        ]
    );

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: {
            ...user.toObject(),
            ...(userProfile && userProfile.toObject()),
            questionsCount,
            answersCount,
        },
        message: "User detail is fetched successfully",
    });
});

// DELETE /users/me
export const getUserInfoUsingJwtToken = asyncErrorHandler(async (req, res) => {
    const { _id: userID } = req.user;

    // checking if user id is valid mongoose _id
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    // const [user, userProfile] = await Promise.all([
    //     User.findById(userID),
    //     UserProfile.findOne({ user: userID }, { _id: false }),
    // ]);

    const user = await User.findById(userID).select(
        "+name +email +role +userImg"
    );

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

    const user = await User.findOne({ email: email }).select("+isVerified");

    console.log(user);

    if (!user) {
        throwError({
            message: "user not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (user.isVerified) {
        throwError({
            message: "User has been verified already",
            statusCode: HttpStatus.CONFLICT,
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

    const user = await User.findOne({ email: email }).select("+isVerified");

    if (!user) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User not found",
        });
    }

    if (user.isVerified) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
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
        subject: "Verify Your Email to Activate Your Account",
        // Mail Message should be here in html format
        html: `
        <html>
        <head>
            <title>Welcome to DevHub!</title>
            <style>
                .verify-btn{
                    margin:30px 0;
                }
                .verify-btn a {
                    color: #ffffff; 
                    background-color: #007bff; 
                    padding: 10px 20px; 
                    text-decoration: none; border-radius: 20px; 
                }
            </style>
        </head>
        <body>
            <h2>
            Welcome to DevHub!</h2>
            <p>Hi there,</p>
            <p>We're excited to have you on board! To get started with DevHub, you just need to verify your email address.</p>
            <p class="verify-btn" ><a href="${CLIENT_URL}/verification?verificationToken=${authToken}" >Verify Email</a></p>
            <p>Please note, this verification link will expire in <strong>5 minutes</strong>. If you didn't request this, you can safely ignore this email.</p>
            <p>If you're having trouble clicking the "Verify Email Now" button, copy and paste the URL below into your web browser:</p>
            <p><a href="${CLIENT_URL}/verification?verificationToken=${authToken}">${CLIENT_URL}/verification?verificationToken=${authToken}</a></p>
            <p>Need help? Feel free to <a href="mailto:${FROM_EMAIL}">contact our support team</a>.</p>
            <p>Best regards,<br>The DevHub Team</p>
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

// PATCH /users/manage-account-status
export const manageUserAccountStatus = asyncErrorHandler(async (req, res) => {
    const { userID, accountStatus } = req.body;

    if (!userID || !accountStatus) {
        throwError({
            message: "User ID and account status is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!mongoose.Types.ObjectId.isValid(userID)) {
        throwError({
            message: "User does not exists",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const user = await User.findById(userID).select("+accountStatus");

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    user.accountStatus = accountStatus;

    await user.save();

    sendSuccessResponse({
        res,
        message: "User account status is updated successfully",
    });

    if (accountStatus === "active") {
        emailServices.sendMailToUserOnAccountActivation({
            email: user.email,
            userName: user.name,
        });
    }

    if (accountStatus === "deactivate") {
        emailServices.sendMailToUserOnAccountDeactivation({
            email: user.email,
            userName: user.name,
        });
    }
});

// PATCH /users/admin/:userID
export const updateAdminInfo = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    const newUserImg = req?.file?.filename;

    const userInfo = req.body.userInfo;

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

    const { name, address, userImg } = JSON.parse(userInfo);

    if (!name || !address || !userImg) {
        throwError({
            message: "Name, address and UserImg is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    let user = await User.findById(userID);

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    user.name = name;
    user.address = address;
    user.userImg = userImg;

    if (newUserImg) {
        if (user.userImg && !user.userImg.startsWith("https://")) {
            // Deleting the previous user img
            deleteFile(user.userImg);
        }

        // Updating the user img
        user.userImg = newUserImg;
    }

    // Saving the updated user details
    await user.save();

    sendSuccessResponse({
        res,
        data: { name, address, userImg: user.userImg },
        message: "User details are updated successfully",
    });
});
