import { FROM_EMAIL } from "../config/config.js";
import { User } from "../schemaModels/model.js";
import { sendMail } from "../utils/index.js";
import { format } from "date-fns";

export const sendEventPostedEmailToOrganizer = ({ email, eventDetails }) => {
    const mailMessageForOrganizer = {
        from: FROM_EMAIL,
        // Email or array of email
        to: email,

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
                        <p>Dear ${email},</p>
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

    sendMail(mailMessageForOrganizer);
};

export const sendNewEventAlertToUsers = async ({ eventDetails }) => {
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
                    eventDetails.eventFormat === "offline"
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
                <li><strong>Email:</strong>${eventDetails.organizerEmail}, 
                <li><strong>Phone Number:</strong>${
                    eventDetails.organizerPhoneNumber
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

    sendMail(mailMessageForUser);
};

export const sendUpdatedEventDetailsToUsers = async ({ eventDetails }) => {
    const users = await User.find({
        $or: [{ role: "user" }, { role: "mentor" }],
    }).select("email");

    const allUsersMail = users.map((user) => user.email);

    const mailMessageForUser = {
        from: FROM_EMAIL,
        to: allUsersMail,
        subject: `Update: Changes to the Event - ${eventDetails.eventName}`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Event Update Notification</title>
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
                    <p>Hello,</p>
                    <p>We want to let you know about some recent updates to an event you might be interested in. Please review the changes to "<strong>${
                        eventDetails.eventName
                    }</strong>":</p>
                    <ul>
                        <li><strong>New Dates:</strong> ${format(
                            new Date(eventDetails.startDate),
                            "MMMM dd, yyyy"
                        )} - ${format(
            new Date(eventDetails.endDate),
            "MMMM dd, yyyy"
        )}</li>
                        <li><strong>Location Update:</strong> ${
                            eventDetails.eventFormat === "offline"
                                ? eventDetails.location
                                : "Online Event"
                        }</li>
                        <li><strong>About the Event:</strong> ${
                            eventDetails.description ||
                            "Join us for a series of engaging sessions and activities."
                        }</li>
                        <li><strong>Registration Deadline:</strong> ${format(
                            new Date(eventDetails.registrationEndDate),
                            "MMMM dd, yyyy"
                        )}</li>
                    </ul>
                    <p>For the latest information, please visit the <a href="${
                        eventDetails.eventURL
                    }">event page</a>.</p>
                    <p>If you have already registered, no action is required, and your spot is still secure.</p>
                    <p>Thank you for your attention to these changes, and we apologize for any inconvenience. We're looking forward to an exciting event and hope to see you there!</p>
                    <p>Warm regards,</p>
                    <p>The DevHub Team</p>
                </div>
                <div class="footer">
                    <p>If you have any questions, contact us at <a href="mailto:${FROM_EMAIL}">${FROM_EMAIL}</a>.</p>
                </div>
            </div>
        </body>
        </html>
        `,
    };

    sendMail(mailMessageForUser);
};
