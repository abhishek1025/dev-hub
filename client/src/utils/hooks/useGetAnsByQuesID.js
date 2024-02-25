import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { REACT_QUERY_KEYS } from "../../constants";
import { apiHandler } from "../../utils";

const useGetAnsByQuesID = (quesID, page, sortBy, LIMIT) => {
    const fetchAnsByQuesID = ({ queryKey }) => {
        const [_key, _page, _sortBy, _limit] = queryKey;
        return apiHandler.getRequest({
            endpoint: `/answers/question/${quesID}?page=${_page}&limit=${_limit}&sort=${_sortBy}`,
        });
    };

    return useQuery({
        queryKey: [REACT_QUERY_KEYS.GET_ANSWER_BY_ID_KEY, page, sortBy, LIMIT],
        queryFn: fetchAnsByQuesID,
        placeholderData: keepPreviousData,
    });
};

export default useGetAnsByQuesID;
