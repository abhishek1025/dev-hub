import { useQuery } from "react-query";
import { getRequest } from "../api";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";

const useGetQuestionByID = (questionID) => {
    return useQuery({
        queryKey: [REACT_QUERY_KEYS.GET_QUESTION_BY_ID_KEY],
        queryFn: () => getRequest({ endpoint: `/questions/${questionID}` }),
    });
};

export default useGetQuestionByID;

