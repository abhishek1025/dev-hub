import { FROM_EMAIL, ROLE_ENUM } from "../config/config.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Announcement, User } from "../schemaModels/model.js";
import { ApiFeatures, sendMail } from "../utils/index.js";

export const postAnnouncement = asyncErrorHandler(async (req, res) => {
    const { subject, message, userType } = req.body;

    if (!subject || !message || !userType) {
        throwError({
            message: "Subject, message, and userType are required",
            statusCode: 400,
        });
    }

    if (!["all", ...ROLE_ENUM].includes(userType)) {
        throwError({
            message: "Invalid user type",
            statusCode: 400,
        });
    }

    const announcement = new Announcement({
        subject,
        message,
        userType,
    });

    const userTypes = userType === "all" ? ["user", "mentor"] : [userType];

    const users = await User.find({
        accountStatus: "active",
        role: {
            $in: userTypes,
        },
    });

    const allEmails = users.map((user) => {
        if (user.role !== "admin") {
            const mailMessage = {
                from: FROM_EMAIL,
                to: user.email,
                subject,
                html: message,
            };

            return sendMail(mailMessage);
        }
    });

    await announcement.save();

    sendSuccessResponse({
        res,
        message: "Announcement posted successfully",
    });

    Promise.all(allEmails);
});

export const getAnnouncements = asyncErrorHandler(async (req, res) => {
    const getQuery = Announcement.find().sort({ createdAt: -1 });

    const userType = req.query.userType || "";

    if (userType) {
        getQuery.where("userType").equals(userType);
    }

    const apiFeature = new ApiFeatures(getQuery, req.query).paginate();

    const announcements = await apiFeature.query;

    sendSuccessResponse({
        res,
        message: "Announcements fetched successfully",
        data: announcements,
    });
});
