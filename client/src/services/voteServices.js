import { postRequest } from "../utils";

export const votePost = async ({ postID, userID, votingStatus }) => {
    await postRequest({
        endpoint: `/posts/${postID}/vote`,
        data: { userID, votingStatus },
    });
};