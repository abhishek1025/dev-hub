import mongoose from "mongoose";
import { FROM_EMAIL, POINTS_CRITERIA } from "../config/config.js";
import { HttpStatus } from "../constant/constants.js";
import {
    asyncErrorHandler,
    sendSuccessResponse,
    throwError,
} from "../helpers/index.js";
import { Event, User } from "../schemaModels/model.js";
import { deleteFile } from "../utils/deleteFile.js";
import { sendMail } from "../utils/sendMail.js";
import { format } from "date-fns";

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

    const user = await User.findById(eventDetails.userID);

    if (!user) {
        throwError({
            statusCode: HttpStatus.NOT_FOUND,
            message: "User not found",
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

    const mailMessageForOrganizer = {
        from: FROM_EMAIL,
        // Email or array of email
        to: user.email,

        subject: "Event Has Been Successfully Posted!",

        // Mail Message should be here in html format
        html: `    
            <!DOCTYPE html>
            <html>
            <head>
                <title>Event Posted Confirmation</title>
                <style>
                    body { font-family: Arial, sans-serif; }
                    .container { max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; }
                    .header { color: #333; }
                    .content { margin-top: 20px; }
                    .footer { margin-top: 40px; font-size: 12px; text-align: center; color: #aaa; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="content">
                        <p>Dear ${user.name},</p>
                        <p>We're excited to inform you that your event, "<strong>${eventDetails.eventName}</strong>," has been successfully posted on our platform.</p>
                        <p>Your event is now visible to our community. Feel free to check the event page and share it with potential attendees. If you need to make any changes or have any questions, don't hesitate to contact us.</p>
                        <p>Thank you for choosing us to promote your event. We're looking forward to making it a success together!</p>
                    </div>
                    <div class="footer">
                        Best regards,<br>
                        The DevHub Team
                    </div>
                </div>
            </body>
            </html>

        
        `,
    };

    const users = await User.find({
        $or: [{ role: "user" }, { role: "mentor" }],
    }).select("email");

    const allUsersMail = users.map((user) => user.email);

    const mailMessageForUser = {
        from: FROM_EMAIL,
        // Email or array of email
        to: allUsersMail,

        subject: `Don't Miss Out: ${eventDetails.eventName} Awaits You! 🎉`,

        // Mail Message should be here in html format
        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <title>New Event Alert</title>

            <style>
                    body { font-family: Arial, sans-serif; }
                    .container { max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; }
                    .header { color: #333; }
                    .content { margin-top: 20px; }
                    .footer { margin-top: 40px; font-size: 12px; text-align: center; color: #aaa; }
                </style>
        </head>
        <body>

            <div class="container">
            <div class="content">
            <p>Hello users,</p>

            <p>We're thrilled to announce a new event that's just been added to our calendar: <strong>${
                eventDetails.eventName
            }</strong>! Here are the details:</p>

            <ul>
                <li><strong>When:</strong> ${format(
                    new Date(eventDetails.startDate),
                    "MMMM dd, yyyy"
                )} - ${format(
            new Date(eventDetails.endDate),
            "MMMM dd, yyyy"
        )}</li>
                <li><strong>Where:</strong> ${
                    eventDetails.location
                        ? eventDetails.location
                        : eventDetails.eventFormat
                }</li>
                <li><strong>About:</strong> Get ready for ${
                    eventDetails.eventType
                }, featuring insightful talks, interactive workshops, and valuable networking opportunities.</li>
                <li><strong>Registration Deadline:</strong> ${format(
                    new Date(eventDetails.registrationEndDate),
                    "MMMM dd, yyyy"
                )}</li>
            </ul>

            <p> Organizer Details: </p>

            <ul>
                <li><strong>Organizer:</strong> ${eventDetails.organizer}</li>
                <li><strong>Email:</strong> Get ready for ${
                    eventDetails.email
                }, 
                <li><strong>Phone Number:</strong> Get ready for ${
                    eventDetails.phoneNumber
                }, 
            </ul>

            <p>Don't miss this opportunity to learn, connect, and grow. Secure your spot now by visiting the <a href="${
                eventDetails.eventURL
            }">event page</a>.</p>

            <p>We look forward to seeing you there!</p>

            <p>Best regards,</p>
            <p>The DevHub Team</p>

            </div>
            </div>
        
        `,
    };

    sendMail(mailMessageForOrganizer);
    sendMail(mailMessageForUser);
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

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        const event = await Event.findByIdAndDelete(eventID).session(session);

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
            $inc: { points: -POINTS_CRITERIA.addEvent },
        }).session(session);
    });

    await session.endSession();

    sendSuccessResponse({
        res,
        message: "Event deleted successfully",
    });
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
