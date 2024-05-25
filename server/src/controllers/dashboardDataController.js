import { asyncErrorHandler, sendSuccessResponse } from "../helpers/index.js";
import {
    Answer,
    Post,
    Question,
    User,
    UserProfile,
} from "../schemaModels/model.js";
import { format } from "date-fns";

const countItemsByMonth = (items) => {
    const MONTH_NAMES = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
    ];

    const DEFAULT_MONTH_COUNT = MONTH_NAMES.map((month) => ({
        month,
        count: 0,
    }));

    return items.reduce((acc, item) => {
        const _month = format(new Date(item.createdAt), "MMM");

        return acc.map(({ month, count }) => {
            if (month === _month) {
                return { month, count: count + 1 };
            }
            return { month, count };
        });
    }, DEFAULT_MONTH_COUNT);
};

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
            $limit: 14,
        },
    ]);

    sendSuccessResponse({
        res,
        data: usersBySkill,
        message: "Users by skill fetched successfully",
    });
});

// GET /dashboard/monthly-users-count/:year
export const getUsersCountByMonthForAYear = asyncErrorHandler(
    async (req, res) => {
        const year = req.params.year;

        const users = await User.find({
            createdAt: {
                $gte: new Date(`${year}-01-01`),
                $lt: new Date(`${parseInt(year) + 1}-01-01`),
            },
        });

        const usersCountByMonth = countItemsByMonth(users);

        sendSuccessResponse({
            res,
            data: usersCountByMonth,
            message: "Users count by month fetched successfully",
        });
    }
);

// GET /dashboard/monthly-content-growth/:year
export const getMonthlyContentGrowthByYear = asyncErrorHandler(
    async (req, res) => {
        const year = req.params.year;

        const [questions, answers, posts] = await Promise.all([
            await Question.find({
                createdAt: {
                    $gte: new Date(`${year}-01-01`),
                    $lt: new Date(`${parseInt(year) + 1}-01-01`),
                },
            }),

            await Answer.find({
                createdAt: {
                    $gte: new Date(`${year}-01-01`),
                    $lt: new Date(`${parseInt(year) + 1}-01-01`),
                },
            }),
            await Post.find({
                createdAt: {
                    $gte: new Date(`${year}-01-01`),
                    $lt: new Date(`${parseInt(year) + 1}-01-01`),
                },
            }),
        ]);

        const questionsCount = countItemsByMonth(questions);
        const answersCount = countItemsByMonth(answers);
        const postsCount = countItemsByMonth(posts);

        sendSuccessResponse({
            res,
            data: {
                questionsCount,
                answersCount,
                postsCount,
            },
            message: "Questions count by month fetched successfully",
        });
    }
);
