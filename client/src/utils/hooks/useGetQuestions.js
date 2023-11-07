import { useInfiniteQuery } from "react-query";
import { getRequest } from "../api";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";

const useGetQuestions = () => {
    const LIMIT = 10;
    return useInfiniteQuery({
        queryKey: [REACT_QUERY_KEYS.GET_QUESTIONS_KEY],
        queryFn: ({ pageParam = 1 }) =>
            getRequest({ endpoint: `/questions?page=${pageParam}&limit=${LIMIT}` }),

        getNextPageParam: (lastPage, allPages) => {
            const nextPage = lastPage.data.length === LIMIT ? allPages.length + 1 : undefined;
            return nextPage;
        },
    });
};

export default useGetQuestions;
