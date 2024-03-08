import { User } from "../schemaModels/model.js";
import {
    sendMailToUserOnBeingPromotedToMentor,
    sendMailToUserOnDemotion,
} from "./emailServices.js";

export const updateUserRole = async (...userIDs) => {
    try {
        userIDs = userIDs.filter(Boolean);

        const users = await User.find({ _id: { $in: userIDs } });

        const emailsOfUsersPromotedToMentor = [];
        const emailsOfUsersDemotedFromMentor = [];

        const usersWithNewRoles = users.filter(Boolean).map((user) => {
            // Promote to user to mentor
            if (
                user &&
                user.points >= 600 &&
                user.role !== "admin" &&
                user.role !== "mentor"
            ) {
                user.role = "mentor";
                emailsOfUsersPromotedToMentor.push({
                    email: user.email,
                    userName: user.name,
                });

                return user.save();
            }

            // Demote the user from mentor
            if (user && user.role === "mentor" && user.points < 600) {
                user.role = "user";
                emailsOfUsersDemotedFromMentor.push({
                    email: user.email,
                    userName: user.name,
                });

                return user.save();
            }
        });

        // Save user's new role
        await Promise.all(usersWithNewRoles);

        // Send mails
        emailsOfUsersPromotedToMentor.forEach((user) => {
            sendMailToUserOnBeingPromotedToMentor(user);
        });

        // Send mails to users demoted from mentor
        emailsOfUsersDemotedFromMentor.forEach((user) => {
            sendMailToUserOnDemotion(user);
        });
    } catch (error) {
        console.log(error);
    }
};
