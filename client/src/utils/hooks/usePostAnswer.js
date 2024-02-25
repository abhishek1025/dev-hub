import { useMutation } from "@tanstack/react-query";
import { showNotification } from "../alerts";
import { postRequest } from "../api";


const usePostAnswer = (setAnswer, refetch, refetchQuestionDetails) => {
    return useMutation({
        mutationFn: (data) =>
            postRequest({
                endpoint: "/answers",
                data,
            }),
        onSuccess: (data) => {
            setAnswer("");
            refetch();
            refetchQuestionDetails();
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

export default usePostAnswer;
