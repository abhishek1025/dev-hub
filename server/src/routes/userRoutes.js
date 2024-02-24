import express from "express";
import {
    addUser,
    deleteUser,
    generateVerificationLink,
    getAllUsers,
    getUserByID,
    updateUser,
    verifyUser,
    getUserInfoUsingJwtToken,
} from "../controllers/userController.js";
import { authenticateToken } from "../middlewares/auth.js";
import upload from "../middlewares/fileUpload.js";
import {
    getUserProfiles,
    storeProfileDetails,
    updateUserProfileDetails,
} from "../controllers/userProfileController.js";

const userRouter = express.Router();

userRouter.route("/").post(addUser).get(getAllUsers).patch().delete();

userRouter
    .route("/verification")
    .get(authenticateToken, verifyUser)
    .post(generateVerificationLink);

userRouter.route("/me").get(authenticateToken, getUserInfoUsingJwtToken);

userRouter.route("/user-profiles").get(getUserProfiles);

userRouter
    .route("/user-profile/:userID")
    .post(upload.single("userImg"), storeProfileDetails)
    .patch(upload.single("userImg"), updateUserProfileDetails);

userRouter
    .route("/:userID")
    .post()
    .get(getUserByID)
    .patch(updateUser)
    .delete(deleteUser);

export default userRouter;
