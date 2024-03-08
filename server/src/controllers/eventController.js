import mongoose from "mongoose";
import { POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Event, User } from "../schemaModels/model.js";
import { emailServices, updateUserRole } from "../services/index.js";
import { deleteFile } from "../utils/deleteFile.js";

// POST /events
export const postEvent = asyncErrorHandler(async (req, res) => {
    let eventDetails = req.body.eventDetails;
    const eventImage = req?.file?.filename;

    const propertiesToCheck = [
        "eventName",
        "startDate",
        "endDate",
        "registrationEndDate",
        "eventType",
        "tags",
        "organizer",
        "organizerEmail",
        "organizerPhoneNumber",
        "eventFormat",
        "eventURL",
        "userID",
    ];

    if (!eventImage) {
        throwError({
            message: "Event Image is required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!eventDetails) {
        throwError({
            message: "Event details are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    eventDetails = JSON.parse(eventDetails);

    const hasAllEventDetails = propertiesToCheck.every(
        (prop) => eventDetails[prop] !== undefined
    );

    if (!hasAllEventDetails) {
        throwError({
            message: "All Event details required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!mongoose.isValidObjectId(eventDetails.userID)) {
        throwError({
            statusCode: HttpStatus.BAD_REQUEST,
            message: "Invalid user ID",
        });
    }

    const user = await User.findOne({
        _id: eventDetails.userID,
        role: "mentor",
    });

    if (!user) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User not found or not a mentor",
        });
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const event = new Event({
            eventImage,
            ...eventDetails,
            user: eventDetails.userID,
        });

        await event.save({ session });
        await User.findByIdAndUpdate(eventDetails.userID, {
            $inc: { points: POINTS_CRITERIA.postEvent },
        }).session(session);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Event is posted successfully",
        statusCode: HttpStatus.CREATED,
    });

    emailServices.sendEventPostedEmailToOrganizer({
        email: user.email,
        eventDetails,
    });

    emailServices.sendNewEventAlertToUsers({ eventDetails });
});

// GET /events
export const getEvents = asyncErrorHandler(async (req, res) => {
    const searchStr = req.query.search;
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;

    const skip = (page - 1) * limit;

    const events = await Event.find({
        $or: [
            {
                eventName: { $regex: new RegExp(searchStr, "i") },
            },

            {
                tags: { $regex: new RegExp(searchStr, "i") },
            },
            {
                organizer: { $regex: new RegExp(searchStr, "i") },
            },
            {
                eventFormat: { $regex: new RegExp(searchStr, "i") },
            },
            {
                eventType: { $regex: new RegExp(searchStr, "i") },
            },
            {
                location: { $regex: new RegExp(searchStr, "i") },
            },
        ],

        registrationEndDate: { $gt: new Date() },
    })
        .sort({
            registrationEndDate: -1,
        })
        .populate({
            path: "user",
            select: "name userImg",
        })
        .skip(skip)
        .limit(limit);

    sendSuccessResponse({
        res,
        data: events,
        message: "All event details fetched successfully",
    });
});

// GET /events/:userID
export const getEventsByUserID = asyncErrorHandler(async (req, res) => {
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;
    const skip = (page - 1) * limit;
    const userID = req.params.userID;

    if (!mongoose.isValidObjectId(userID)) {
        throwError({
            message: "Invalid User ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const [events, user] = await Promise.all([
        Event.find({ user: userID })
            .populate({
                path: "user",
                select: "name, userImg",
            })
            .sort("-createdAt")
            .skip(skip)
            .limit(limit),
        User.find({ user: userID }),
    ]);

    if (!user) {
        throwError({
            message: "User not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: events,
        message: "All event details fetched successfully",
    });
});

// PATCH /events/:eventID
export const updateEvent = asyncErrorHandler(async (req, res) => {
    const eventID = req.params.eventID;
    const eventDetails = req.body.eventDetails;
    const newEventImage = req?.file?.filename;

    if (!eventDetails) {
        throwError({
            message: "Event details are required",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    if (!mongoose.isValidObjectId(eventID)) {
        throwError({
            message: "Invalid Event ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const event = await Event.findById(eventID);

    if (!event) {
        throwError({
            message: "Event not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    const updatedEventDetails = JSON.parse(eventDetails);

    if (newEventImage) {
        if (event.eventImage) {
            deleteFile(event.eventImage);
        }

        updatedEventDetails.eventImage = newEventImage;
    }

    Object.assign(event, updatedEventDetails);

    await event.save();

    sendSuccessResponse({
        res,
        message: "Event details updated successfully",
    });

    emailServices.sendUpdatedEventDetailsToUsers({
        eventDetails: updatedEventDetails,
    });
});

// DELETE events/:eventID
export const deleteEvent = asyncErrorHandler(async (req, res) => {
    const eventID = req.params.eventID;

    if (!mongoose.isValidObjectId(eventID)) {
        throwError({
            message: "Invalid Event ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    let event;

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        event = await Event.findByIdAndDelete(eventID).session(session);

        if (!event) {
            throwError({
                message: "Event not found",
                statusCode: HttpStatus.NOT_FOUND,
            });
        }

        if (event.eventImage) {
            deleteFile(event.eventImage);
        }

        await User.findByIdAndUpdate(event.user, {
            $inc: { points: -POINTS_CRITERIA.postEvent },
        }).session(session);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Event deleted successfully",
    });

    updateUserRole(event?.user?.toString());
});

// GET events/:eventID
export const getEventByID = asyncErrorHandler(async (req, res) => {
    const eventID = req.params.eventID;

    if (!mongoose.isValidObjectId(eventID)) {
        throwError({
            message: "Invalid Event ID",
            statusCode: HttpStatus.BAD_REQUEST,
        });
    }

    const event = await Event.findById(eventID);

    if (!event) {
        throwError({
            message: "Event not found",
            statusCode: HttpStatus.NOT_FOUND,
        });
    }

    sendSuccessResponse({
        res,
        data: event,
        message: "Event details fetched successfully",
    });
});
