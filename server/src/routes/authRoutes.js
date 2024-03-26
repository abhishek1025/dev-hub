import express from "express";
import {
    changePassword,
    forgotPassword,
    generateOTP,
    login,
    logout,
} from "../controllers/authController.js";
import { authenticateToken } from "../middlewares/auth.js";

const authRouter = express.Router();

authRouter.route("/login").post(login);
authRouter.route("/logout").get(logout);

// Changing password using old password
authRouter.route("/change-password").patch(authenticateToken, changePassword);

// Changing the password using the OTP
authRouter.route("/forgot-password").post(forgotPassword);

// Generate OTP
authRouter.route("/generate-otp").post(generateOTP);

export default authRouter;
