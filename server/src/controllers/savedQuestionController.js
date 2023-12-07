import mongoose, { mongo } from "mongoose";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { HttpStatus } from "../constant/constants.js";
import { SavedQuestion, Question, User } from "../schemaModels/model.js";
import ApiFeatures from "../utils/apiFeatures.js";

export const saveQuestion = asyncErrorHandler(async (req, res) => {
    const { userID, questionID } = req.body;

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(questionID)
    ) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user or question ID",
        });
    }

    const [user, question] = await Promise.all([
        User.findById(userID),
        Question.findById(questionID),
    ]);

    if (!user || !question) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User or Question does not exist",
        });
    }

    const isQuestionSaved = await SavedQuestion.findOne({
        $and: [{ user: userID }, { question: questionID }],
    });

    if (isQuestionSaved) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Question already bookmarked",
        });
    }

    let savedQuestion = new SavedQuestion({
        user: userID,
        question: questionID,
    });

    savedQuestion = await savedQuestion.save();

    sendSuccessResponse({
        res,
        data: savedQuestion,
        message: "Question saved successfully",
    });
});

export const removeSavedQuestion = asyncErrorHandler(async (req, res) => {
    const { questionID, userID } = req.params;

    if (
        !mongoose.isValidObjectId(questionID) ||
        !mongoose.isValidObjectId(userID)
    ) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Question ID or User ID is missing or invalid",
        });
    }

    const savedQuestion = await SavedQuestion.findOneAndDelete({
        $and: [{ user: userID, question: questionID }],
    });

    if (!savedQuestion) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "Bookmarked question not found",
        });
    }

    sendSuccessResponse({
        res,
        message: "Bookmarked question removed successfully",
    });
});

export const getSavedQuestions = asyncErrorHandler(async (req, res) => {
    const query = SavedQuestion.find().populate({
        path: "question",
        populate: {
            path: "user",
            select: "name email userImg",
        },
    });

    const apiFeature = new ApiFeatures(query, req.query).paginate();

    const savedQuestions = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: savedQuestions,
        message: "Saved Questions fetched successfully",
    });
});

export const getSavedQuestionByUserID = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "User ID is invalid or missing",
        });
    }

    // const query = SavedQuestion.find({ user: userID })
    //     .populate({
    //         path: "question",
    //         populate: {
    //             path: "user",
    //             select: "name email userImg",
    //         },
    //     })
    //     .find({
    //         "question.questionTitle": { $regex: new RegExp(" ", "i") },
    //     });

    const searchStr = req.query.search || "";

    const query = SavedQuestion.aggregate([
        // {
        //     $match: {
        //         questionTitle: {
        //             $regex: "Optimizing CSS Delivery",
        //             $options: "i",
        //         },
        //     },
        // },
        {
            $lookup: {
                from: "questions",
                localField: "question",
                foreignField: "_id",
                as: "question",
            },
        },
        { $unwind: "$question" },
    ]);

    const apiFeature = new ApiFeatures(query, req.query).paginate();

    const savedQuestions = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: savedQuestions,
        message: "User's saved questions are fetched successfully",
    });
});

export const checkIfUserHasBookmarked = asyncErrorHandler(async (req, res) => {
    const { userID, questionID } = req.params;

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(questionID)
    ) {
        throwError({
            message: "User ID and Question ID are missing or invalid",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const hasUserSavedQuestion = await SavedQuestion.findOne({
        $and: [{ user: userID }, { question: questionID }],
    });

    sendSuccessResponse({
        res,
        statusCode: HttpStatus.OK,
        data: {
            hasUserSavedQuestion: !!hasUserSavedQuestion,
        },
        message: `The user has ${
            hasUserSavedQuestion ? "bookmarked" : "not bookmarked"
        } question`,
    });
});
