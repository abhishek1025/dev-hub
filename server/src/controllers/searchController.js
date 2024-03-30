import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Answer, Post, Question, User } from "../schemaModels/model.js";

// GET /search?search=&type=
export const searchDatabase = asyncErrorHandler(async (req, res) => {
    const search = req.query.q;
    const type = req.query.type;

    const ALLOWED_TYPES = ["question", "answer", "post", "user"];

    if (type && !ALLOWED_TYPES.includes(type)) {
        throwError({
            message: "Invalid search type",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!search) {
        sendSuccessResponse({
            res,
            data: [],
            message: "Search Results",
        });

        return;
    }

    const getQuestionQuery = Question.find({
        $text: { $search: search },
    }).select("questionTitle");

    const getAnswersQuery = Answer.find({
        ansExplanation: { $regex: search, $options: "i" },
    }).select("question ansExplanation");

    const getPostsQuery = Post.find({
        $text: { $search: search },
    }).select("title");

    const getUsersQuery = User.aggregate([
        {
            $lookup: {
                from: "userprofiles",
                localField: "_id",
                foreignField: "user",
                as: "profile",
            },
        },
        {
            $unwind: "$profile",
        },
        {
            $match: {
                $or: [
                    { name: { $regex: search, $options: "i" } },
                    { "profile.profession": { $regex: search, $options: "i" } },
                    { "profile.bio": { $regex: search, $options: "i" } },
                    { "profile.skills": { $regex: search, $options: "i" } },
                ],
            },
        },
        {
            $project: {
                _id: 1,
                name: 1,
                // "profile.profession": 1,
                // "profile.bio": 1,
                // "profile.skills": 1,
            },
        },
    ]);

    const QUERY_MAP = {
        question: getQuestionQuery,
        answer: getAnswersQuery,
        post: getPostsQuery,
        user: getUsersQuery,
    };

    let results = {};

    if (type) {
        const queryResults = await QUERY_MAP[type].limit(10);
        results[type] = queryResults;
        results.length = queryResults.length;
    } else {
        const [question, answer, post, user] = await Promise.all(
            Object.values(QUERY_MAP).map((query) => query.limit(5))
        );

        // results = {
        //     questions: questions.map(({ _id, questionTitle }) => {
        //         return {
        //             _id,
        //             text: questionTitle,
        //             type: "question",
        //         };
        //     }),
        //     posts: posts.map(({ _id, title }) => {
        //         return {
        //             _id,
        //             text: title,
        //             type: "post",
        //         };
        //     }),
        //     users: users.map(({ _id, name }) => {
        //         return {
        //             _id,
        //             text: name,
        //             type: "user",
        //         };
        //     }),
        //     answers: answers.map(({ _id }) => {
        //         return {
        //             _id,
        //             text: `answer containing ${search}`,
        //             type: "answer",
        //         };
        //     }),
        // };

        results = {
            question,
            answer,
            post,
            user,
            length: [...question, ...answer, ...post, ...user].length,
        };
    }

    sendSuccessResponse({
        res,
        data: results,
        message: "Search Results",
    });
});
