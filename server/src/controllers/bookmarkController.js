import mongoose, { Schema } from "mongoose";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Bookmark, Post, Question, User } from "../schemaModels/model.js";
import { HttpStatus } from "../constant/constants.js";

// POST /bookmarks/post
export const bookmarkPost = asyncErrorHandler(async (req, res) => {
    const { userID, postID } = req.body;

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(postID)
    ) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user or post ID",
        });
    }

    const [user, post] = await Promise.all([
        User.findById(userID),
        Post.findById(postID),
    ]);

    if (!user || !post) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User or Post does not exist",
        });
    }

    const isPostBookmarked = await Bookmark.findOne({
        user: userID,
        doc: postID,
        docType: "Post",
    });

    if (isPostBookmarked) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Post already bookmarked",
        });
    }

    const bookmark = new Bookmark({
        user: userID,
        doc: postID,
        docType: "Post",
    });

    await bookmark.save();

    sendSuccessResponse({
        res,
        message: "Post bookmarked successfully",
    });
});

// POST /bookmarks/question
export const bookmarkQuestion = asyncErrorHandler(async (req, res) => {
    const { userID, questionID } = req.body;

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(questionID)
    ) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user or Question ID",
        });
    }

    const [user, question] = await Promise.all([
        User.findById(userID),
        Question.findById(questionID),
    ]);

    if (!user || !question) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User or Post does not exist",
        });
    }

    const isQuestionBookmarked = await Bookmark.findOne({
        user: userID,
        doc: questionID,
        docType: "Question",
    });

    if (isQuestionBookmarked) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Question already bookmarked",
        });
    }

    const bookmark = new Bookmark({
        user: userID,
        doc: questionID,
        docType: "Question",
    });

    await bookmark.save();

    sendSuccessResponse({
        res,
        message: "Question bookmarked successfully",
    });
});

// GET /bookmarks/user/:userID?bookmarkType=(Post || Question)
export const getBookmarks = asyncErrorHandler(async (req, res) => {
    const { userID } = req.params;
    const bookmarkType = req.query.bookmarkType;
    const searchText = req.query.search || "";
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;
    const skip = (page - 1) * limit;

    if (!mongoose.isValidObjectId(userID) || !bookmarkType) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user ID or Bookmark Type is missing",
        });
    }

    const match =
        bookmarkType === "Post"
            ? { title: { $regex: new RegExp(searchText, "i") } }
            : {
                  $or: [
                      {
                          questionTitle: {
                              $regex: new RegExp(searchText, "i"),
                          },
                      },
                      { tags: { $in: [new RegExp(searchText, "i")] } },
                  ],
              };

    let bookmarks = await Bookmark.find({
        user: userID,
        docType: bookmarkType,
    })
        .populate({
            path: "doc",
            match,
            populate: {
                path: bookmarkType === "Post" ? "mentor" : "user",
                select: "name userImg",
            },
        })
        .skip(skip)
        .limit(limit);

    bookmarks = bookmarks.filter((bookmark) => bookmark.doc);

    sendSuccessResponse({
        res,
        data: bookmarks,
        message: "Bookmarked fetched successfully",
    });
});

// DELETE /bookmarks/remove/user/:useID/doc/:docID
export const removeBookmark = asyncErrorHandler(async (req, res) => {
    const { userID, docID } = req.params;

    if (!mongoose.isValidObjectId(userID) || !mongoose.isValidObjectId(docID)) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user ID, doc ID",
        });
    }

    const bookmark = await Bookmark.findOneAndDelete({
        user: userID,
        doc: docID,
    });

    if (!bookmark) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "Bookmark not found",
        });
    }

    sendSuccessResponse({
        res,
        message: "Bookmark removed successfully",
    });
});

// GET /bookmarks/check/user/:userID/doc/:docID
export const checkBookmark = asyncErrorHandler(async (req, res) => {
    const { userID, docID } = req.params;

    if (!mongoose.isValidObjectId(userID) || !mongoose.isValidObjectId(docID)) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user ID, doc ID",
        });
    }

    const bookmark = await Bookmark.findOne({
        user: userID,
        doc: docID,
    });

    sendSuccessResponse({
        res,
        data: { isBookmarked: !!bookmark },
        message: "Bookmark checked successfully",
    });
});
