import bcrypt from "bcrypt";
import { FROM_EMAIL } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import { ExpiredTokenStore, User } from "../schemaModels/model.js";
import { generateAuthToken, sendMail } from "../utils/index.js";

import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";

import { randomInt } from "crypto";

export const login = asyncErrorHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throwError({
            message: "Email and password required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const user = await User.findOne({ email }).select(
        "+password +isVerified +firstLogIn +accountStatus"
    );

    if (!user) {
        throwError({
            message: "User does not exist with this email address",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    // Comparing the password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throwError({
            message: "Wrong password, please check your password",
            statusCode: HttpStatus.UNAUTHORIZED,
        });
    }

    if (!user.isVerified) {
        throwError({
            message:
                "Your account has not yet been verified. Please check your email to complete the verification process to log in.",
            statusCode: HttpStatus.FORBIDDEN,
        });
    }

    if (["deactivate"].includes(user.accountStatus)) {
        throwError({
            message:
                "Your account has been suspended by Administrator. Please contact the administrator for more information.",
            statusCode: HttpStatus.FORBIDDEN,
        });
    }

    const userInfoForToken = {
        name: user.name,
        _id: user._id,
        role: user.role,
    };

    const authToken = generateAuthToken(userInfoForToken);

    // //   Cookie expiry date will be one month from date of cookie set
    // const cookieExpiryDate = new Date();
    // cookieExpiryDate.setDate(cookieExpiryDate.getDate() + 7);

    // //   Setting cookie to response
    // res.cookie("authToken", authToken, {
    //     domain: "localhost",
    //     expires: cookieExpiryDate,
    // });

    sendSuccessResponse({
        res,
        statusCode: HttpStatus.OK,
        message: `Authentication successful, Welcome ${user.name}`,
        data: { user, authToken },
    });

    user.lastLogInDate = new Date();
    await user.save();
});

export const logout = asyncErrorHandler(async (req, res) => {
    const authToken = req.cookies.authToken || "";

    if (authToken) {
        const tokeStore = new ExpiredTokenStore({ token: authToken });
        await tokeStore.save();
    }

    // res.clearCookie("authToken");

    sendSuccessResponse({
        res,
        statusCode: HttpStatus.OK,
        message: "Logout successfully",
    });
});

export const changePassword = asyncErrorHandler(async (req, res) => {
    const { email, oldPassword, newPassword } = req.body;

    if (!email || !oldPassword || !newPassword) {
        throwError({
            message: "Email, Old password and new password are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        throwError({
            message: "User does not exist with this email address",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    // Comparing the password
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);

    if (!isOldPasswordValid) {
        throwError({
            message: "Wrong Old password, please check your password",
            statusCode: HttpStatus.UNAUTHORIZED,
        });
    }

    user.password = newPassword;

    await user.save();

    sendSuccessResponse({
        res,
        statusCode: HttpStatus.OK,
        message: "Password has been changed successfully",
    });
});

export const generateOTP = asyncErrorHandler(async (req, res) => {
    const email = req.body.email;

    if (!email) {
        throwError({
            message: "Email is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const user = await User.findOne({ email }).select("+OTP");

    console.log(user);

    if (!user) {
        throwError({
            message: "User does not exist with this email address",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    //   Generating OTP
    const OTPCode = randomInt(100000, 999999);

    user.OTP = {
        code: OTPCode,
        expiration: new Date(Date.now() + 5 * 60 * 1000),
    };

    // Sending mail to the user
    const mailMessage = {
        from: FROM_EMAIL,
        // Email or array of email
        to: user.email,
        subject: "OTP for password reset",
        // Mail Message should be here in html format
        html: `
            <html>
            <head>
                <title>OTP for Password Reset</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        margin: 20px;
                        color: #333;
                    }
                    .otp-code {
                        font-size: 18px;
                        font-weight: bold;
                        color: #007bff;
                    }
                </style>
            </head>
            <body>
                <p>Dear ${user.name},</p>
                <p>You recently requested to reset your password for your account. Use the OTP code below to proceed with setting a new password:</p>
                <p class="otp-code">${OTPCode}</p>
                <p>Please note, this OTP is valid for <strong>5 minutes</strong> only. If you did not request a password reset, please ignore this email.
                <p>Warm regards,</p>
                <p>The DevHub Team</p>
            </body>
            </html>

        `,
    };

    Promise.allSettled([user.save(), sendMail(mailMessage)]);

    sendSuccessResponse({
        res,
        message: "Your OPT code has been sent to mail. Please check it",
        statusCode: HttpStatus.OK,
        data: {
            OTPCode,
        },
    });
});

export const forgotPassword = asyncErrorHandler(async (req, res) => {
    const { email, OTPCode, newPassword } = req.body;

    if (!email || !OTPCode || !newPassword) {
        throwError({
            message: "Email, OTP code and password is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const user = await User.findOne({ email }).select("+OTP");

    if (!user) {
        throwError({
            message: "User does not exist with this email address",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const OTPCodeExpiration = new Date(user.OTP.expiration);

    const isOPTCodeValid = user.OTP.code === OTPCode;

    if (!isOPTCodeValid) {
        throwError({
            message: "Incorrect code, please check and enter correct code.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }
    const isOTPCodeExpired = OTPCodeExpiration < new Date();

    if (isOTPCodeExpired) {
        throwError({
            message: "The code has been expired. Please enter a new code.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }
    user.password = newPassword;
    user.OTP.code = null;
    user.OTP.expiration = null;

    await user.save();

    sendSuccessResponse({
        res,
        message: "Your password has been changed successfully",
        statusCode: HttpStatus.OK,
    });
});
