import { useQuery } from "@tanstack/react-query";
import { getRequest } from "../api";
import useUserAuthContext from "./useUserAuthContext";

const useCheckBookmark = ({ docID, setIsBookmarked }) => {
    const { currentUser } = useUserAuthContext();

    return useQuery({
        queryKey: [docID, "checkBookmark", currentUser?._id],
        queryFn: async ({ queryKey }) => {
            const response = await getRequest({
                endpoint: `/bookmarks/is-bookmarked/user/${currentUser?._id}/doc/${queryKey[0]}`,
            });

            setIsBookmarked(response?.data?.isBookmarked);

            return response?.data?.isBookmarked || false;
        },
        enabled: !!currentUser?._id,
    });
};

export default useCheckBookmark;
