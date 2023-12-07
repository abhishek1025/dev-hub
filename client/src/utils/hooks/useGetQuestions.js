import { useInfiniteQuery } from "react-query";
import { getRequest } from "../api";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";

const useGetQuestions = (searchText) => {
    const LIMIT = 10;
    return useInfiniteQuery({
        queryKey: [REACT_QUERY_KEYS.GET_QUESTIONS_KEY, searchText],
        queryFn: ({ pageParam = 1, queryKey }) => {
            const searchText = queryKey[1];
            let endpoint = `/questions?page=${pageParam}&limit=${LIMIT}`;
            if (searchText) {
                endpoint = `${endpoint}&search=${searchText}`;
            }
            return getRequest({
                endpoint: endpoint,
            });
        },

        getNextPageParam: (lastPage, allPages) => {
            const nextPage =
                lastPage.data.length === LIMIT ? allPages.length + 1 : undefined;
            return nextPage;
        },
    });
};

export default useGetQuestions;
