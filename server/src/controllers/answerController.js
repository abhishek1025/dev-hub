import mongoose from "mongoose";
import { POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Answer, Question, User, Vote } from "../schemaModels/model.js";
import { ApiFeatures, countVotes } from "../utils/index.js";
import { updateUserRole } from "../services/userRoleUpdateServices.js";
import { voteServices } from "../services/index.js";
import { sendMailOnPostingAns } from "../services/emailServices.js";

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
        Question.findById(questionID).populate({
            path: "user",
            select: "name email",
        }),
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

    sendMailOnPostingAns({
        name: user.name,
        authorName: question.user.name,
        authorEmail: question.user.email,
        questionID,
    });

    updateUserRole(userID);
});

// GET /answers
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

// DELETE /answers/:answerID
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

// POST /answers/:answerID/vote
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

    const [answer, user] = await Promise.all([
        await Answer.findById(answerID),
        await User.findById(userID),
    ]);

    if (!answer) {
        throwError({
            message: "answer does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!answer || !user) {
        throwError({
            message: "Answer or User does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!answer.user) {
        throwError({
            message: "Cannot vote as Answer's author does not exists.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (answer.user.toString() === userID) {
        throwError({
            message: "Answer's author cannot vote to his/her question",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const vote = await Vote.findOne({
        user: userID,
        docID: answerID,
        doc: "Answer",
    });

    if (vote && vote.votingStatus === votingStatus) {
        await voteServices.removeVote({
            vote,
            doc: answer,
            voterID: user._id,
            authorID: answer.user.toString(),
        });

        sendSuccessResponse({
            res,
            message: "Vote is Removed successfully",
        });

        updateUserRole(userID, answer.user.toString());

        return;
    }

    if (vote) {
        await voteServices.updateVotingStatus({
            vote,
            votingStatus,
            doc: answer,
            voterID: user._id,
            authorID: answer.user.toString(),
        });

        sendSuccessResponse({
            res,
            message: "Vote is Updated successfully",
        });

        updateUserRole(userID, answer.user.toString());

        return;
    }

    await voteServices.createVote({
        doc: answer,
        docName: "Answer",
        docID: answerID,
        user,
        answer,
        votingStatus,
        authorID: answer.user.toString(),
    });

    sendSuccessResponse({
        res,
        message: "Vote is added successfully",
    });

    updateUserRole(userID, answer.user.toString());
});

// GET /answers/:answerID/check-vote/:userID
export const checkVotingStatus = asyncErrorHandler(async (req, res) => {
    const { answerID, userID } = req.params;

    if (
        !mongoose.isValidObjectId(answerID) ||
        !mongoose.isValidObjectId(userID)
    ) {
        throwError({
            message: "Invalid Answer ID or User ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const vote = await Vote.findOne({
        user: userID,
        docID: answerID,
        doc: "Answer",
    });

    sendSuccessResponse({
        res,
        data: {
            hasVoted: !!vote,
            votingStatus: vote?.votingStatus,
        },
        message: "Voting status checked",
    });
});

// GET /answers/question/:questionID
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

    console.log(req.query);

    const apiFeature = new ApiFeatures(query, req.query).sort().paginate();

    const answers = await apiFeature.query;

    sendSuccessResponse({
        res,
        data: answers,
        message: "Answers are fetched successfully",
    });
});

// GET /answers/:answerID
export const getAnswerByID = asyncErrorHandler(async (req, res) => {
    const answerID = req.params.answerID;

    if (!mongoose.isValidObjectId(answerID)) {
        throwError({
            message: "Invalid Answer ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const answer = await Answer.findById(answerID).populate({
        path: "question",
        select: "questionTitle explanation createdAt",
    });

    if (!answer) {
        throwError({
            message: "Answer does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!answer.question) {
        throwError({
            message: "Question does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: answer,
        message: "Answer is fetched successfully",
    });
});

// PATCH /answers/:answerID
export const updateAnswer = asyncErrorHandler(async (req, res) => {
    const answerID = req.params.answerID;
    const { ansExplanation } = req.body;

    if (!mongoose.isValidObjectId(answerID)) {
        throwError({
            message: "Invalid Answer ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!ansExplanation) {
        throwError({
            message: "Answer explanation is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const answer = await Answer.findByIdAndUpdate(answerID, {
        ansExplanation,
    });

    if (!answer) {
        throwError({
            message: "Answer does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        message: "Answer is updated successfully",
    });
});
