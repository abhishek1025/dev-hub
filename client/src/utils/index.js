import { SERVER_URL } from "../config";

export * from "./alerts";
export * as apiHandler from "./api";
export * from "./api";
export * from "./handleCookies";
export * from "./hooks";

export const hasUserVoted = (votes = [], userID) => {
    const userVote = votes.find((vote) => vote.user === userID);

    return userVote ? userVote.votingStatus : "";
};

export const getFormattedUserImageURL = (url) => {
    if (!url) {
        return;
    }

    if (url.startsWith("https://")) {
        return url;
    }

    return `${SERVER_URL}/${url}`;
};

export const formatViews = (views) => {
    return views.length > 1000 ? views.length / 1000 : views.length;
};


