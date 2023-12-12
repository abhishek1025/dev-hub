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

const userRouter = express.Router();

userRouter
    .route("/")
    .post(upload.single("userImg"), addUser)
    .get(getAllUsers)
    .patch()
    .delete();

userRouter
    .route("/verification")
    .get(authenticateToken, verifyUser)
    .post(generateVerificationLink);

userRouter.route("/me").get(authenticateToken, getUserInfoUsingJwtToken);

userRouter
    .route("/:userID")
    .post()
    .get(getUserByID)
    .patch(upload.single("userImg"), updateUser)
    .delete(deleteUser);


export default userRouter;
