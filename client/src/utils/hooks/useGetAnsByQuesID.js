import { useQuery } from "react-query";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";
import { getRequest } from "../api";

// const QUERY_PARAMS_VALUE = {
//     highestVotes: "-upVotes",
//     lowestVotes: "upVotes",
//     mostRecent: "-createdAt",
//     oldest: "createdAt",
// };

const useGetAnsByQuesID = (quesID, page, sortBy, LIMIT) => {

    // const fetchAnsByQuesID = ({ pageParam = 1, queryKey }) => {
    //     const [_queryKey, sort] = queryKey;
    //     return getRequest({
    //         endpoint: `/answers/question/${quesID}?page=${pageParam}&limit=${LIMIT}&sort=${sort}`,
    //     });
    // };

    const fetchAnsByQuesID = ({ queryKey }) => {
        const [_key, _page, _sortBy, _limit] = queryKey;
        return getRequest({
            endpoint: `/answers/question/${quesID}?page=${_page}&limit=${_limit}&sort=${_sortBy}`,
        });
    };

    // return useInfiniteQuery({
    //     queryKey: [REACT_QUERY_KEYS.GET_ANSWER_BY_ID_KEY, sortBy],
    //     queryFn: fetchAnsByQuesID,
    //     getNextPageParam: (lastPage, allPages) => {
    //         const nextPage = lastPage.data.length === LIMIT ? allPages.length + 1 : null;
    //         return nextPage;
    //     },
    //     getPreviousPageParam: (firstPage, allPages) => {
    //         const prevPage = allPages[0].page > 1 ? allPages[0].page - 1 : null;
    //         return prevPage;
    //     },
    // });

    return useQuery({
        queryKey: [REACT_QUERY_KEYS.GET_ANSWER_BY_ID_KEY, page, sortBy, LIMIT],
        queryFn: fetchAnsByQuesID,
        keepPreviousData: true,
    });
};

export default useGetAnsByQuesID;
