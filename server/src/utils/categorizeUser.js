const categorizeUser = (points) => {
    if (points >= 1000) {
        return "Gold";
    }

    if (points >= 500) {
        return "Silver";
    }

    return "Bronze";
};

export default categorizeUser;
