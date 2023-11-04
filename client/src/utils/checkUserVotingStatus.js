const hasUserVoted = (votes, userID) => {
    votes = votes || [];
    const userVote = votes.find((vote) => vote.user === userID);

    return userVote ? userVote.votingStatus : "";
};

export default hasUserVoted;
