import { useState } from "react";
import { toast } from "react-toastify";
import useUserAuthContext from "./useUserAuthContext";
import { deleteRequest, postRequest } from "../api";
import { showNotification } from "../alerts";

const useBookmark = ({ docType, refetchBookmarks }) => {
    const [isBookmarked, setIsBookmarked] = useState(false);
    const { currentUser } = useUserAuthContext();

    const handleBookmark = async ({ docID }) => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!!",
                message: "Please login to bookmark this content",
            });
            return;
        }

        // update the UI
        setIsBookmarked(!isBookmarked);

        showNotification({
            icon: "success",
            title: "Success!!",
            message: `${docType} is ${
                isBookmarked ? "removed from" : "saved to"
            } bookmarks`,
        });

        // Determine the endpoint based on the content type
        const apiRequestConfig = {
            post: {
                endpoint: "/bookmarks/post",
                data: {
                    postID: docID,
                    userID: currentUser._id,
                },
            },
            question: {
                endpoint: "/bookmarks/question",
                data: {
                    questionID: docID,
                    userID: currentUser._id,
                },
            },
        };

        const response = await postRequest(apiRequestConfig[docType]);

        if (!response.ok) {
            setIsBookmarked(!isBookmarked);
            toast.error(response.message);
        }
    };

    const removeBookmark = async ({ docID }) => {
        if (!currentUser) {
            return toast.error("Please login to bookmark this content");
        }

        setIsBookmarked(false);

        showNotification({
            icon: "success",
            title: "Success!!",
            message: `${docType} is ${
                isBookmarked ? "removed from" : "saved to"
            } bookmarks`,
        });

        const response = await deleteRequest({
            endpoint: `/bookmarks/remove/user/${currentUser._id}/doc/${docID}`,
        });

        refetchBookmarks();

        // If the backend returns an error, revert the UI update and show an error
        if (!response.ok) {
            setIsBookmarked(!isBookmarked); // Revert the changes in UI
            toast.error(response.message);
        }
    };

    return { isBookmarked, setIsBookmarked, handleBookmark, removeBookmark };
};

export default useBookmark;
