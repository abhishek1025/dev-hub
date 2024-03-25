import { Router } from "express";
import {
    bookmarkPost,
    bookmarkQuestion,
    checkBookmark,
    getBookmarks,
    removeBookmark,
} from "../controllers/bookmarkController.js";

const bookmarkRouter = Router();

bookmarkRouter.route("/post").post(bookmarkPost);

bookmarkRouter.route("/question").post(bookmarkQuestion);

bookmarkRouter.route("/user/:userID").get(getBookmarks);

bookmarkRouter
    .route("/is-bookmarked/user/:userID/doc/:docID")
    .get(checkBookmark);

bookmarkRouter.route("/remove/user/:userID/doc/:docID").delete(removeBookmark);

export default bookmarkRouter;
