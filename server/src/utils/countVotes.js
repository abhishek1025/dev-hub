export const countVotes = (votes) => {
    const upVotes = votes.filter(
        (vote) => vote.votingStatus === "upvote"
    ).length;
    const downVotes = votes.filter(
        (vote) => vote.votingStatus === "downvote"
    ).length;

    return {
        upVotes,
        downVotes,
    };
};
