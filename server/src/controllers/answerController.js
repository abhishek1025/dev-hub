import mongoose from "mongoose";
import { POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Answer, Question, User } from "../schemaModels/model.js";
import { ApiFeatures, countVotes } from "../utils/index.js";
import { updateUserRole } from "../services/userRoleUpdateServices.js";

// POST /answers
export const addAnswer = asyncErrorHandler(async (req, res) => {
    const { questionID, userID, ansExplanation } = req.body;

    if (!questionID || !userID || !ansExplanation) {
        throwError({
            message: "Question ID, user ID and answer are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (
        !mongoose.isValidObjectId(questionID) ||
        !mongoose.isValidObjectId(userID)
    ) {
        throwError({
            message: "Invalid question ID or user ID.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const [question, user] = await Promise.all([
        Question.findById(questionID),
        User.findById(userID),
    ]);

    if (!user || !question) {
        throwError({
            message: "User or User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    let answer = new Answer({
        question: questionID,
        user: userID,
        ansExplanation,
    });

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        await User.findByIdAndUpdate(userID, {
            $inc: { points: POINTS_CRITERIA.postAnswer },
        }).session(session);

        question.answerCount += 1;

        const results = await Promise.all([
            answer.save({ session }),
            question.save({ session }),
        ]);

        answer = results[0];
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        data: answer,
        message: "Answer is posted successfully",
    });

    updateUserRole(userID);
});

export const getAllAnswers = asyncErrorHandler(async (req, res) => {
    const answers = await Answer.find().populate({
        path: "user",
        select: "name email userImg",
    });

    sendSuccessResponse({
        res,
        data: answers,
        message: "Answers are fetched successfully",
    });
});

export const deleteAnswer = asyncErrorHandler(async (req, res) => {
    const answerID = req.params.answerID;

    if (!mongoose.isValidObjectId(answerID)) {
        throwError({
            message: "Invalid answer ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }
    const answer = await Answer.findById(answerID);

    if (!answer) {
        throwError({
            message: "Answer does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const totalVotes = answer.votes.length > 2 ? answer.votes.length : 2;
        await Promise.all([
            Answer.findOneAndDelete(answerID).session(session),
            User.findByIdAndUpdate(answer.user, {
                $inc: { points: totalVotes * POINTS_CRITERIA.deleteAnswer },
            }),
        ]);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Question is deleted successfully",
    });
});

export const getAnswerByUserID = asyncErrorHandler(async (req, res) => {
    const userID = req.params.userID;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            message: "User ID is invalid or missing.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const getAnswersQuery = Answer.find({ user: userID }).populate({
        path: "question",
        select: "questionTitle",
    });

    const apiFeature = new ApiFeatures(getAnswersQuery, req.query)
        .sort()
        .paginate();

    const answers = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: answers,
        message: "Answers are fetched successfully",
    });
});

export const voteAnswer = asyncErrorHandler(async (req, res) => {
    const answerID = req.params.answerID;
    const { userID, votingStatus } = await req.body;

    if (
        !mongoose.isValidObjectId(answerID) ||
        !mongoose.isValidObjectId(userID) ||
        !votingStatus
    ) {
        throwError({
            message:
                "Answer ID, User ID or voting status is missing. Please check it.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    let results = [];
    let userIsRemovingVote = false;

    // Populate the field to check is user exists or not
    const answer = await Answer.findById(answerID).populate({
        path: "user",
        select: "name",
    });

    if (!answer) {
        throwError({
            message: "answer does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!answer.user) {
        throwError({
            message: "Cannot vote as answer's author does not exists.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (answer.user._id.toString() === userID) {
        throwError({
            message: "Answer's author cannot vote to his/her question",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const userVoteIndex = answer.votes.findIndex(
            (vote) => vote.user.toString() === userID
        );

        if (userVoteIndex === -1) {
            answer.votes.push({ votingStatus, user: userID });
        } else {
            userIsRemovingVote =
                answer.votes[userVoteIndex].votingStatus === votingStatus;
            /**
             * If user has upvote --> downvote and vice versa
             * if user has upvote or downvote and new voting status is same as previous then it will remove the voting status
             */
            answer.votes[userVoteIndex].votingStatus = userIsRemovingVote
                ? ""
                : votingStatus;
        }

        // Counting upVotes and downVotes
        const votesCount = countVotes(answer.votes);
        answer.upVotes = votesCount.upVotes;
        answer.downVotes = votesCount.downVotes;

        results = await Promise.all([
            answer.save({ session }),
            // Increasing or decreasing the point of author
            User.findByIdAndUpdate(answer.user, {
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

    updateUserRole(userID, answer.user.toString());
});

export const getAnswersByQuestionID = asyncErrorHandler(async (req, res) => {
    const questionID = req.params.questionID;

    if (!mongoose.isValidObjectId(questionID)) {
        throwError({
            message: "Question ID is invalid or missing.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const query = Answer.find({ question: questionID }).populate({
        path: "user",
        select: "name email userImg",
    });

    const apiFeature = new ApiFeatures(query, req.query).sort().paginate();

    const answers = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: answers,
        message: "Answers are fetched successfully",
    });
});
