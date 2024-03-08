import mongoose from "mongoose";
import { User, Vote } from "../schemaModels/model.js";
import { POINTS_CRITERIA } from "../config/config.js";

export const createVote = async ({
    doc,
    docID,
    user,
    votingStatus,
    docName,
    authorID,
}) => {
    const vote = new Vote({
        doc: docName,
        docID,
        user: user._id,
        votingStatus,
    });

    if (votingStatus === "upvote") {
        doc.upVotes++;
    } else {
        doc.downVotes++;
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        await Promise.all([
            await vote.save({ session }),

            await doc.save({ session }),

            // Increasing or decreasing the point of author
            await User.findByIdAndUpdate(authorID, {
                $inc: { points: POINTS_CRITERIA[votingStatus] },
            }).session(session),

            // Increasing the point of voter
            await User.findByIdAndUpdate(user._id, {
                $inc: { points: POINTS_CRITERIA.vote },
            }).session(session),
        ]);
    });

    await session.endSession();
};

export const updateVotingStatus = async ({
    vote,
    votingStatus,
    doc,
    authorID,
}) => {
    if (votingStatus === "upvote") {
        doc.upVotes++;
        doc.downVotes--;
    } else {
        doc.upVotes--;
        doc.downVotes++;
    }

    vote.votingStatus = votingStatus;

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        await Promise.all([
            await vote.save({ session }),

            await doc.save({ session }),

            // Increasing or decreasing the point of author
            await User.findByIdAndUpdate(authorID, {
                $inc: { points: POINTS_CRITERIA[votingStatus] },
            }).session(session),
        ]);
    });

    await session.endSession();
};

export const removeVote = async ({ vote, doc, voterID, authorID }) => {
    if (vote.votingStatus === "upvote") {
        doc.upVotes--;
    } else {
        doc.downVotes--;
    }

    const session = await mongoose.startSession();

    await session.withTransaction(async () => {
        await Promise.all([
            await vote.deleteOne({ session }),

            await doc.save({ session }),

            // decreasing the point of voter on removing vote
            await User.findByIdAndUpdate(voterID, {
                $inc: { points: POINTS_CRITERIA.removeVote },
            }).session(session),

            // decreasing the point of author on removing vote
            await User.findByIdAndUpdate(authorID, {
                $inc: { points: -POINTS_CRITERIA.upvote },
            }).session(session),
        ]);
    });

    await session.endSession();
};
