import { CLIENT_URL, FROM_EMAIL } from "../config/config.js";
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
    }).select("name email");

    const prepareEmailForEachUser = ({ email, name }) => {
        const mailMessage = {
            from: FROM_EMAIL,
            // Email or array of email
            to: email,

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
            <p>Hello ${name},</p>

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

        return sendMail(mailMessage);
    };

    const allMails = users.map(({ name, email }) => {
        return prepareEmailForEachUser({ name, email });
    });

    await Promise.all([...allMails]);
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

export const sendMailToUserOnBeingPromotedToMentor = async ({
    email,
    userName,
}) => {
    const mailMessageForPromotionToMentor = {
        from: FROM_EMAIL,
        to: email, // Assuming this is the promoted user's email address
        subject: `Congratulations! You've Been Promoted to Mentor`,

        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Welcome to Your New Mentor Role</title>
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
                    <div class="header">
                        <h2>Congratulations on Your Promotion!</h2>
                    </div>
                    <div class="content">
                        <p>Dear ${userName},</p>
                        <p>We are thrilled to announce that you have been promoted to the role of <strong>Mentor</strong> on our platform! Your contributions and dedication have not gone unnoticed, and we believe you will bring great value in this new capacity.</p>
                        <p>With your new role, you are now granted the ability to:</p>
                        <ul>
                            <li>Post articles to share your knowledge and insights.</li>
                            <li>Organize and post events to engage with the community.</li>
                        </ul>
                        <p>We are excited to see how you will use these new features to contribute further to our community. Should you have any questions or need assistance, please don't hesitate to reach out.</p>
                        <p>Thank you for being an integral part of our community. We look forward to your continued contributions and to supporting you in your new role as a Mentor.</p>
                        <p>Warmest congratulations,</p>
                        <p>The DevHub Team</p>
                    </div>
                    <div class="footer">
                        <p>If you have any questions or need further information, please feel free to contact us at <a href="mailto:${FROM_EMAIL}">${FROM_EMAIL}</a>.</p>
                    </div>
                </div>
            </body>
            </html>
    `,
    };

    sendMail(mailMessageForPromotionToMentor);
};

export const sendMailToUserOnDemotion = async ({ email, userName }) => {
    const mailMessageForDemotion = {
        from: FROM_EMAIL,
        to: email,
        subject: `Important Update on Your Role`,

        html: `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Role Update Notification</title>
            <style>
                body { font-family: Arial, sans-serif; }
                .container { width: 100%; max-width: 600px; margin: auto; padding: 20px; }
                .content { margin-top: 20px; }
                .footer { margin-top: 20px; font-size: 12px; text-align: center; color: #888; }
            </style>
        </head>
        <body>
            <div class="container">
                <h4>Hello ${userName},</h4>
                <p>We want to inform you about a change in your role within our community. Due to recent activities on the platform, you have been demoted from the Mentor position to a User. This decision reflects our community guidelines and engagement expectations.</p>
                <p>This change isn't permanent. We value your participation and encourage you to engage actively with the community. Your contributions are important, and there are opportunities to regain your Mentor status through positive contributions and active engagement.</p>
                <p>We're here to support you in this journey and look forward to seeing your continued involvement in our community.</p>
                <p>Warm regards, <br>The DevHub Team</p>
                <div class="footer">
                    Questions or need support? <a href="mailto:${FROM_EMAIL}">Contact us</a>.
                </div>
            </div>
        </body>
        </html>
        `,
    };

    sendMail(mailMessageForDemotion);
};

export const sendMailToUserOnAccountDeactivation = async ({
    email,
    userName,
}) => {
    const mailMessageForDeactivation = {
        from: FROM_EMAIL,
        to: email,
        subject: `Your Account Has Been Deactivated`,

        html: `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Account Deactivation Notification</title>
        <style>
            body { font-family: Arial, sans-serif; }
            .container { width: 100%; max-width: 600px; margin: auto; padding: 20px; }
            .content { margin-top: 20px; }
            .footer { margin-top: 20px; font-size: 12px; text-align: center; color: #888; }
        </style>
    </head>
    <body>
        <div class="container">
            <h4>Hello ${userName},</h4>
            <p>We regret to inform you that your account with DevHub has been deactivated. This action was taken in accordance with our community guidelines and terms of service.</p>
            <p>If you believe this to be an error or wish to discuss this matter, please contact us directly. We are committed to ensuring a fair and supportive environment for all our members.</p>
            <p>Best regards, <br>The DevHub Team</p>
            <div class="footer">
                For inquiries, please email <a href="mailto:${FROM_EMAIL}">our support team</a>.
            </div>
        </div>
    </body>
    </html>
    `,
    };

    sendMail(mailMessageForDeactivation);
};

export const sendMailToUserOnAccountActivation = async ({
    email,
    userName,
}) => {
    const mailMessageForActivation = {
        from: FROM_EMAIL,
        to: email,
        subject: `Your Account Has Been Activated`,

        html: `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Account Activation Confirmation</title>
        <style>
            body { font-family: Arial, sans-serif; }
            .container { width: 100%; max-width: 600px; margin: auto; padding: 20px; }
            .content { margin-top: 20px; }
            .footer { margin-top: 20px; font-size: 12px; text-align: center; color: #888; }
        </style>
    </head>
    <body>
        <div class="container">
            <h4>Hello ${userName},</h4>
            <p>We are pleased to inform you that your account with DevHub has been successfully activated. You now have full access to our community and all its features.</p>
            <p>Explore, connect, and contribute to the DevHub community today. We're excited to see what you'll achieve!</p>
            <p>If you have any questions or need assistance, please do not hesitate to contact us.</p>
            <p>Welcome aboard, <br>The DevHub Team</p>
            <div class="footer">
                For support, please email <a href="mailto:${FROM_EMAIL}">our team</a>.
            </div>
        </div>
    </body>
    </html>
    `,
    };

    sendMail(mailMessageForActivation);
};

export const sendMailOnPostingAns = async ({
    authorEmail,
    authorName,
    name,
    questionID,
}) => {
    const mailMessage = {
        from: FROM_EMAIL,
        to: authorEmail,
        subject: "New Answer Posted on Your Question",
        html: `
            <p>Hi ${authorName},</p>
            <p><strong>${name}</strong> has posted an answer on your question.</p>
             <p>To view the answer, visit the following link: <a href="${CLIENT_URL}/questions/${questionID}"}>View Question</a></p>
            <p>Best regards,<br>The DevHub Team</p>
        `,
    };

    sendMail(mailMessage);
};

export const sendMailOnPostingComment = async ({
    authorEmail,
    authorName,
    name,
    postID,
}) => {
    const mailMessage = {
        from: FROM_EMAIL,
        to: authorEmail,
        subject: "New Comment Posted on Your Post",
        html: `
            <p>Hi ${authorName},</p>
            <p><strong>${name}</strong> has posted a comment on your post.</p>
             <p>To view the comment, visit the following link: <a href="${CLIENT_URL}/posts/${postID}"}>View Post</a></p>
            <p>Best regards,<br>The DevHub Team</p>
        `,
    };

    sendMail(mailMessage);
};
