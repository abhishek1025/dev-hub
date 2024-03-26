import { asyncErrorHandler, sendSuccessResponse } from "../helpers/index.js";
import { Question, User, UserProfile } from "../schemaModels/model.js";

// GET /dashboard/metrics
export const getDashboardMetrics = asyncErrorHandler(async (req, res) => {
    const [totalUsers, totalMentors, totalQuestions] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "mentor" }),
        Question.countDocuments(),
    ]);

    sendSuccessResponse({
        res,
        data: {
            totalUsers,
            totalMentors,
            totalQuestions,
        },
        message: "Dashboard metrics fetched successfully",
    });
});

// GET /dashboard/active-deactivated-ratio
export const getActiveDeactivatedRatio = asyncErrorHandler(async (req, res) => {
    const [activeUsers, deactivatedUsers] = await Promise.all([
        User.countDocuments({ accountStatus: "active" }),
        User.countDocuments({ accountStatus: "deactivate" }),
    ]);

    sendSuccessResponse({
        res,
        data: {
            activeUsers,
            deactivatedUsers,
        },
        message: "Active and deactivated users ratio fetched successfully",
    });
});

// GET /dashboard/users-by-skill
export const getUsersBySkill = asyncErrorHandler(async (req, res) => {
    const usersBySkill = await UserProfile.aggregate([
        {
            $unwind: "$skills",
        },
        {
            $group: {
                _id: "$skills",
                count: { $sum: 1 },
            },
        },

        {
            $addFields: {
                skill: "$_id",
            },
        },

        {
            $project: {
                _id: 0,
                skill: 1,
                count: 1,
            },
        },

        {
            $sort: {
                count: -1,
            },
        },

        {
            $limit: 10,
        },
    ]);

    sendSuccessResponse({
        res,
        data: usersBySkill,
        message: "Users by skill fetched successfully",
    });
});
