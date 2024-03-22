import { useInfiniteQuery } from "@tanstack/react-query";
import { getRequest } from "../api";
import { REACT_QUERY_KEYS } from "../../constants";
import useUserAuthContext from "./useUserAuthContext";

const useGetQuestions = (searchText, searchParamsValue) => {
    const LIMIT = 10;
    const { currentUser } = useUserAuthContext();
    return useInfiniteQuery({
        queryKey: [
            REACT_QUERY_KEYS.GET_QUESTIONS_KEY,
            searchText,
            searchParamsValue,
            currentUser,
        ],
        queryFn: ({ pageParam = 1, queryKey }) => {
            const searchText = queryKey[1];
            let endpoint = `/questions?page=${pageParam}&limit=${LIMIT}&filter=${
                searchParamsValue ? searchParamsValue : "newest"
            }&userID=${currentUser ? currentUser?._id : ""}`;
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
