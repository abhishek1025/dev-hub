import mongoose from "mongoose";
import { POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Answer, Question, Tag, User } from "../schemaModels/model.js";
import { ApiFeatures, countVotes } from "../utils/index.js";
import { updateUserRole } from "../services/index.js";

export const addQuestion = asyncErrorHandler(async (req, res) => {
    const { questionTitle, explanation, tags, user } = req.body;

    if (!questionTitle || !explanation || !tags || !user) {
        throwError({
            message: "All the mentioned fields are required.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!mongoose.isValidObjectId(user)) {
        throwError({
            message: "User ID is not valid.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    // Starting session for transaction
    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const isUserExists = await User.findByIdAndUpdate(user, {
            $inc: {
                points:
                    POINTS_CRITERIA.postQuestion +
                    tags.length * POINTS_CRITERIA.addTag,
            },
        }).session(session);

        if (!isUserExists) {
            throwError({
                message: "User not found",
                statusCode: HttpStatus.NOT_FOUND,
            });
        }

        const question = new Question({
            questionTitle,
            explanation,
            tags,
            user,
        });

        await question.save({ session });

        // Finds the tag by its name and inc the count by one if there is already and creates new if there is not any.
        await Promise.all(
            tags.map((tag) => {
                return Tag.findOneAndUpdate(
                    { tagName: tag },
                    { $inc: { count: 1 } },
                    { upsert: true, new: true }
                ).session(session);
            })
        );
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Your question has been posted successfully.",
    });

    updateUserRole(user);
});

export const getAllQuestions = asyncErrorHandler(async (req, res) => {
    const searchStr = req.query.search || "";

    // const getQuestionQuery = Question.aggregate([
    //     {
    //         $match: {
    //             questionTitle: {
    //                 $regex: searchStr,
    //                 $options: "i",
    //             },
    //         },
    //     },
    //     {
    //         $lookup: {
    //             from: "answers",
    //             localField: "_id",
    //             foreignField: "question",
    //             as: "answers",
    //         },
    //     },
    //     {
    //         $lookup: {
    //             from: "users",
    //             localField: "user",
    //             foreignField: "_id",
    //             as: "user",
    //         },
    //     },
    //     {
    //         $lookup: {
    //             from: "userprofiles",
    //             localField: "user._id",
    //             foreignField: "user",
    //             as: "userProfile",
    //         },
    //     },
    //     {
    //         $addFields: {
    //             answersCount: { $size: "$answers" },
    //             user: { $arrayElemAt: ["$user", 0] },
    //             userProfile: { $arrayElemAt: ["$userProfile", 0] },
    //         },
    //     },

    //     {
    //         $project: {
    //             answers: 0,
    //             "user.OTP": 0,
    //             "user.isVerified": 0,
    //             "user.address": 0,
    //             "user.points": 0,
    //             "user.createdAt": 0,
    //             "user.updatedAt": 0,
    //             "user.password": 0,
    //             "user.__v": 0,
    //             "user.email": 0,
    //             firstLogin: 0,
    //             role: 0,
    //             "userProfile._id": 0,
    //             "userProfile.profession": 0,
    //             "userProfile.bio": 0,
    //             "userProfile.education": 0,
    //             "userProfile.skills": 0,
    //             "userProfile.yearsOfExperience": 0,
    //             "userProfile.socialAccounts": 0,
    //         },
    //     },
    //     {
    //         $sort: {
    //             createdAt: -1,
    //         },
    //     },
    // ]);

    const getQuestionQuery = Question.find({
        questionTitle: {
            $regex: new RegExp(searchStr, "i"),
        },
    })
        .populate({
            path: "user",
            select: "name userImg",
        })
        .sort({
            createdAt: -1,
        });

    const apiFeature = new ApiFeatures(getQuestionQuery, req.query).paginate();

    let questions = await apiFeature.query;

    questions = questions.filter((question) => question.user);

    sendSuccessResponse({
        res,
        data: questions,
        message: "All questions are fetched successfully",
    });
});

export const deleteQuestion = asyncErrorHandler(async (req, res) => {
    const questionID = req.params.questionID;

    if (!mongoose.isValidObjectId(questionID)) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    // Reduce the count of tags as the question is deleted by user
    const question = await Question.findById(questionID).select("tags user");

    if (!question) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        await Promise.all([
            // Deleting Question
            Question.findByIdAndDelete(questionID).session(session),

            // Decreasing the count of tags
            ...question.tags.map((tag) => {
                return Tag.findOneAndUpdate(
                    { tagName: tag, count: { $gt: 0 } },
                    {
                        $inc: { count: -1 },
                    }
                ).session(session);
            }),

            // Decreasing the points of user on deleting the question
            User.findByIdAndUpdate(question.user, {
                $inc: { points: POINTS_CRITERIA.deleteAnswer },
            }).session(session),
        ]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Question has been deleted successfully.",
    });
});

export const updateTheQuestionStatus = asyncErrorHandler(async (req, res) => {
    const questionID = req.params.questionID;

    if (!mongoose.isValidObjectId(questionID)) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    let question = await Question.findById(questionID);

    if (!question) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    question.isQuestionClosed = !question.isQuestionClosed;

    question = await question.save();

    sendSuccessResponse({
        res,
        data: question,
        message: "Question status has been updated successfully.",
    });
});

export const getQuestionByID = asyncErrorHandler(async (req, res) => {
    const questionID = req.params.questionID;

    if (!mongoose.isValidObjectId(questionID)) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const [question, totalAnswers] = await Promise.all([
        Question.findById(questionID).populate({
            path: "user",
            select: "name userImg",
        }),
        Answer.find({ question: questionID }).countDocuments(),
        // Vote.find({ doc: "Question", docID: questionID }),
    ]);

    if (!question) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: { ...question.toObject(), totalAnswers },
        message:
            "The question details along with answers are fetched successfully.",
    });
});

export const voteQuestion = asyncErrorHandler(async (req, res) => {
    const questionID = req.params.questionID;
    const { votingStatus, userID } = req.body;

    if (
        !mongoose.isValidObjectId(questionID) ||
        !mongoose.isValidObjectId(userID) ||
        !votingStatus
    ) {
        throwError({
            message:
                "Question ID, User ID or voting status is missing. Please check it.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    let results = [];
    let userIsRemovingVote = false;

    const question = await Question.findById(questionID).populate({
        path: "user",
        select: "name",
    });

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        if (!question) {
            throwError({
                message: "Question does not exists.",
                statusCode: HttpStatus.NOT_FOUND,
            });
        }

        if (!question.user) {
            throwError({
                message: "Cannot vote as Question's author does not exists.",
                statusCode: HttpStatus.BAD_REQUEST,
            });
        }

        if (question.user._id.toString() === userID) {
            throwError({
                message: "Question's author cannot vote to his/her question",
                statusCode: HttpStatus.BAD_REQUEST,
            });
        }

        const userVoteIndex = question.votes.findIndex(
            (vote) => vote.user.toString() === userID
        );

        if (userVoteIndex === -1) {
            question.votes.push({ votingStatus, user: userID });
        } else {
            userIsRemovingVote =
                question.votes[userVoteIndex].votingStatus === votingStatus;
            /**
             * If user has upvote --> downvote and vice versa
             * if user has upvote or downvote and new voting status is same as previous then it will remove the voting status
             */
            question.votes[userVoteIndex].votingStatus = userIsRemovingVote
                ? ""
                : votingStatus;
        }

        const votesCount = countVotes(question.votes);
        question.upVotes = votesCount.upVotes;
        question.downVotes = votesCount.downVotes;

        results = await Promise.all([
            question.save({ session }),

            // Increasing or decreasing the point of author
            User.findByIdAndUpdate(question.user, {
                $inc: {
                    points: userIsRemovingVote
                        ? -POINTS_CRITERIA[votingStatus]
                        : POINTS_CRITERIA[votingStatus],
                },
            }).session(session),

            // Increasing or decreasing the point of voter
            User.findByIdAndUpdate(userID, {
                $inc: {
                    points: userIsRemovingVote
                        ? POINTS_CRITERIA.removeVote
                        : POINTS_CRITERIA.vote,
                },
            }).session(session),
        ]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        data: results[0],
        message: `Your vote has been ${
            userIsRemovingVote ? "removed" : "recorded"
        } successfully.`,
    });

    updateUserRole(userID, question.user._id);
});

export const getTopUpVotedQuestion = asyncErrorHandler(async (req, res) => {
    const questions = await Question.find()
        .select("questionTitle")
        .sort("-upVotes")
        .limit(5);

    sendSuccessResponse({
        res,
        data: questions,
        message: "Questions with highest upvoted are fetched successfully.",
    });
});

export const recordQuestionViews = asyncErrorHandler(async (req, res) => {
    const { userID, questionID } = req.body;

    if (
        !mongoose.isValidObjectId(userID) ||
        !mongoose.isValidObjectId(questionID)
    ) {
        throwError({
            message: "User ID or Question ID is missing or is not valid.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    let [user, question] = await Promise.all([
        User.findById(userID),
        Question.findById(questionID),
    ]);

    if (!user || !question) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "Question or User not found",
        });
    }

    if (userID === question.user.toString()) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "User cannot view own question",
        });
    }

    if (question.views.includes(userID)) {
        throwError({
            statusCode: HttpStatus.CONFLICT,
            message: "Question views are already recorded.",
        });
        return;
    }

    question.views.push(userID);
    question = await question.save();

    sendSuccessResponse({
        res,
        data: question,
        message: "Question views are recorded successfully.",
    });
});

// GET /questions/user/:userID
export const getQuestionsByUser = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            message: "User ID is not valid.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const getQuestionQuery = Question.find({
        user: userID,
    })
        .populate({
            path: "user",
            select: "name userImg",
        })
        .sort({
            createdAt: -1,
        });

    const apiFeature = new ApiFeatures(getQuestionQuery, req.query)
        .paginate()
        .sort();

    const questions = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: questions,
        message: "Questions are fetched successfully.",
    });
});
