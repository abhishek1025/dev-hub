import mongoose from "mongoose";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { HttpStatus } from "../constant/constants.js";
import { Question, User } from "../schemaModels/model.js";

// GET /users/:userID/tags
export const getUsersTagsCount = asyncErrorHandler(async (req, res) => {
    const { userID } = req.params;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            message: "Invalid user ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const tagsCount = await Question.aggregate([
        {
            $match: {
                user: new mongoose.Types.ObjectId(userID),
            },
        },
        {
            $unwind: "$tags",
        },
        {
            $group: {
                _id: "$tags",
                count: { $sum: 1 },
            },
        },
        {
            $addFields: {
                tagName: "$_id",
            },
        },
        {
            $project: {
                _id: 0,
            },
        },
        {
            $sort: { tagName: 1 },
        },
    ]);

    sendSuccessResponse({
        res,
        data: tagsCount,
        message: "Tags count are fetched successfully",
    });
});
