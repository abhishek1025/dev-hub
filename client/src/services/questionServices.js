/** Necessary functions  */

import { patchRequest, postRequest } from "../utils";

export const recordViews = async ({ questionID, userID }) => {
    await patchRequest({
        endpoint: "/questions/views",
        data: {
            questionID,
            userID,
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
