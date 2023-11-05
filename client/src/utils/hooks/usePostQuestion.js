import { QueryClient, useMutation } from "react-query";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";
import { showNotification } from "../alerts";
import { postRequest } from "../api";

const queryClient = new QueryClient();

const usePostQuestion = (resetForm) => {
    return useMutation({
        mutationFn: (data) => postRequest({ endpoint: "/questions", data }),

        onSuccess: (data) => {
            resetForm();
            queryClient.invalidateQueries(REACT_QUERY_KEYS.GET_QUESTIONS_KEY);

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
