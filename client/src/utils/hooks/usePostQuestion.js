import { useMutation } from "@tanstack/react-query";
import { showNotification } from "../alerts";
import { postRequest } from "../api";

const usePostQuestion = (resetForm) => {
    return useMutation({
        mutationFn: (data) => postRequest({ endpoint: "/questions", data }),

        onSuccess: (data) => {
            resetForm();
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

export default usePostQuestion;
