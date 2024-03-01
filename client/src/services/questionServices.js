/** Necessary functions  */

import { deleteRequest, patchRequest, postRequest } from "../utils";

// Func to save question in user's collection
export const saveQuestion = async ({ action, questionID, userID }) => {
    let res;

    if (action === "save") {
        res = await postRequest({
            endpoint: "/saved-questions",
            data: { userID, questionID },
        });
    } else {
        res = await deleteRequest({
            endpoint: `/saved-questions/${questionID}/user/${userID}`,
        });
    }

    return res;
};

export const recordViews = async ({ questionID, currentUser }) => {
    await patchRequest({
        endpoint: "/questions/views",
        data: {
            questionID,
            userID: currentUser?._id,
        },
    });
};

export const postAnswer = async ({ answer, questionID, userID }) => {
    const res = await postRequest({
        endpoint: "/answers",
        data: { ansExplanation: answer, questionID, userID },
    });

    return res;
};

export const voteQuestion = async ({ userID, votingStatus, questionID }) => {
    const res = await patchRequest({
        endpoint: `/questions/${questionID}/vote`,
        data: { userID, votingStatus },
    });

    return res;
};
