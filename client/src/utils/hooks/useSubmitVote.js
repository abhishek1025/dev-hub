import { useMutation } from "@tanstack/react-query";
import { showNotification } from "../alerts";
import { patchRequest } from "../api";

const useSubmitVote = (endpoint, refetch) => {
    return useMutation({
        mutationFn: (data) => patchRequest({ endpoint, data }),

        onSuccess: (data) => {
            refetch();
            showNotification({
                icon: "success",
                title: "Success!",
                message: data.message,
            });
        },

        onError: (error) => {
            showNotification({
                icon: "error",
                title: "Error!",
                message: error.message,
            });
        },
    });
};

export default useSubmitVote;
