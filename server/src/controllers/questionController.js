import mongoose from "mongoose";
import { POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import {
    Answer,
    Question,
    Tag,
    User,
    UserProfile,
    Vote,
} from "../schemaModels/model.js";
import { updateUserRole, voteServices } from "../services/index.js";
import { ApiFeatures } from "../utils/index.js";

// POST /questions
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


    let getQuestionQuery;

    if (searchStr) {
        getQuestionQuery = Question.find({
            $text: { $search: searchStr },
        }).populate({
            path: "user",
            select: "name userImg",
        });
    } else {
        getQuestionQuery = Question.find().populate({
            path: "user",
            select: "name userImg",
        });
    }

    const filter = req.query.filter;
    const userID = req.query.userID;

    if (!filter) {
        getQuestionQuery.sort({
            score: -1,
        });
    }

    if (filter === "newest") {
        getQuestionQuery.sort("-createdAt");
    }

    if (filter === "recommended" && !mongoose.isValidObjectId(userID)) {
        sendSuccessResponse({
            res,
            data: [],
            message: "All questions are fetched successfully",
        });
        return;
    }

    if (filter === "recommended" && mongoose.isValidObjectId(userID)) {
        const user = await UserProfile.findOne({ user: userID }).select(
            "skills"
        );

        if (!user) {
            sendSuccessResponse({
                res,
                data: [],
                message: "All questions are fetched successfully",
            });
            return;
        }

        getQuestionQuery
            .where({
                tags: {
                    $in: user.skills,
                },
            })
            .sort("-createdAt");
    }

    if (filter === "unanswered") {
        getQuestionQuery.where({ answerCount: 0 }).sort("createdAt");
    }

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

// POST /questions/:questionID/vote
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

    const [question, user] = await Promise.all([
        await Question.findById(questionID),
        await User.findById(userID),
    ]);

    if (!question || !user) {
        throwError({
            message: "Question or User does not exists.",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    if (!question.user) {
        throwError({
            message: "Cannot vote as Question's author does not exists.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (question.user.toString() === userID) {
        throwError({
            message: "Question's author cannot vote to his/her question",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const vote = await Vote.findOne({
        user: userID,
        docID: questionID,
        doc: "Question",
    });

    if (vote && vote.votingStatus === votingStatus) {
        await voteServices.removeVote({
            vote,
            doc: question,
            voterID: user._id,
            authorID: question.user.toString(),
        });

        sendSuccessResponse({
            res,
            message: "Vote is Removed successfully",
        });

        updateUserRole(userID, question.user.toString());

        return;
    }

    if (vote) {
        await voteServices.updateVotingStatus({
            vote,
            votingStatus,
            doc: question,
            voterID: user._id,
            authorID: question.user.toString(),
        });

        sendSuccessResponse({
            res,
            message: "Vote is Updated successfully",
        });

        updateUserRole(userID, question.user.toString());

        return;
    }

    await voteServices.createVote({
        doc: question,
        docName: "Question",
        docID: questionID,
        user,
        question,
        votingStatus,
        authorID: question.user.toString(),
    });

    sendSuccessResponse({
        res,
        message: "Vote is added successfully",
    });

    updateUserRole(userID, question.user.toString());
});

// GET /questions/:questionID/check-vote/:userID
export const checkVotingStatus = asyncErrorHandler(async (req, res) => {
    const { questionID, userID } = req.params;

    if (
        !mongoose.isValidObjectId(questionID) ||
        !mongoose.isValidObjectId(userID)
    ) {
        throwError({
            message: "Invalid Question ID or User ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const vote = await Vote.findOne({
        user: userID,
        docID: questionID,
        doc: "Question",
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

// PATCH /questions/:questionID
export const updateQuestion = asyncErrorHandler(async (req, res) => {
    const questionID = req.params.questionID;
    const { questionTitle, explanation, tags } = req.body;

    if (!questionTitle || !explanation || !tags?.length) {
        throwError({
            message: "All the mentioned fields are required.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!mongoose.isValidObjectId(questionID)) {
        throwError({
            message: "Question ID is not valid.",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    await Question.findByIdAndUpdate(
        {
            _id: questionID,
        },
        {
            questionTitle,
            explanation,
            tags,
        }
    );

    sendSuccessResponse({
        res,
        message: "Question has been updated successfully.",
    });
});
