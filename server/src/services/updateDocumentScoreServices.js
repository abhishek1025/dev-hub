import { Post, Question } from "../schemaModels/model.js";
import { calculateHotScore } from "../utils/index.js";

export const calculateQuestionScoreInBatch = async (batchSize = 100) => {
    let offset = 0;
    let processing = true;

    while (processing) {
        // Fetch a batch of questions
        const questions = await Question.find()
            .skip(offset)
            .limit(batchSize)
            .exec();

        if (questions.length === 0) {
            processing = false;
            console.log("No more questions to process.");
            break;
        }

        // Process each question in the current batch
        const updatePromises = questions.map(async (question) => {
            const { _id, upVotes, downVotes, createdAt } = question;

            const score = calculateHotScore({
                upVotes,
                downVotes,
                createdAt,
            });
            // Here you might want to update each question with the new score
            return Question.updateOne({ _id }, { $set: { score: score } });
        });

        // Wait for all updates in the batch to complete
        await Promise.all(updatePromises);

        console.log(`Processed ${questions.length} questions.`);

        offset += batchSize; // Move the offset
    }
};

export const calculatePostsScoreInBatch = async (batchSize = 100) => {
    let offset = 0;
    let processing = true;

    while (processing) {
        // Fetch a batch of questions
        const posts = await Post.find().skip(offset).limit(batchSize).exec();

        if (posts.length === 0) {
            processing = false;
            console.log("No more Posts to process.");
            break;
        }

        // Process each question in the current batch
        const updatePromises = posts.map(async (post) => {
            const { _id, upVotes, downVotes, createdAt } = post;

            const score = calculateHotScore({
                upVotes,
                downVotes,
                createdAt,
            });

            // Here you might want to update each question with the new score
            return Post.updateOne({ _id }, { $set: { score: score } });
        });

        // Wait for all updates in the batch to complete
        await Promise.all(updatePromises);

        console.log(`Processed ${posts.length} Posts.`);

        offset += batchSize; // Move the offset
    }
};
