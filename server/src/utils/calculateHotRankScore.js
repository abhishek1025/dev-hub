export const calculateHotScore = ({ upVotes, downVotes, createdAt }) => {
    // Constants
    const epoch = new Date(1970, 0, 1); // January 1, 1970

    // Helper function to calculate seconds since the epoch
    function epochSeconds(createdAt) {
        const timeDiff = createdAt - epoch;
        return timeDiff / 1000; // Convert milliseconds to seconds
    }

    // Calculate the score
    const s = upVotes - downVotes;
    const order = Math.log10(Math.max(Math.abs(s), 1));
    const sign = s > 0 ? 1 : s < 0 ? -1 : 0;
    const seconds = epochSeconds(createdAt) - 1134028003;

    return parseFloat((sign * order + seconds / 45000).toFixed(7));
};
