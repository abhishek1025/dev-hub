export * from "./alerts";
export * as apiHandler from "./api";
export * from "./api";
export * from "./handleCookies";

export const hasUserVoted = (votes=[], userID) => {
    const userVote = votes.find((vote) => vote.user === userID);

    return userVote ? userVote.votingStatus : "";
};
