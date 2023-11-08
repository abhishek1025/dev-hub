import { useQuery } from "react-query";
import { getRequest } from "../api";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";

const useHasUserSavedQuestion = (questionID, userID) => {
    return useQuery({
        queryKey: [REACT_QUERY_KEYS.HAS_USER_SAVED_QUESTION_KEY, userID],
        queryFn: ({ queryKey }) => {
            const [_key, _userID] = queryKey;
            return getRequest({
                endpoint: `/saved-questions/${questionID}/is-bookmarked/${_userID}`,
            });
        },
    });
};

export default useHasUserSavedQuestion;
