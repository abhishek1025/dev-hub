import { useInfiniteQuery } from "@tanstack/react-query";
import { getRequest } from "../api";
import { REACT_QUERY_KEYS } from "../../constants";

const useGetPosts = (searchText) => {
    const LIMIT = 10;
    return useInfiniteQuery({
        queryKey: [REACT_QUERY_KEYS.GET_POSTS, searchText],
        queryFn: ({ pageParam = 1, queryKey }) => {
            const searchText = queryKey[1];
            let endpoint = `/posts?page=${pageParam}&limit=${LIMIT}`;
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

export default useGetPosts;
