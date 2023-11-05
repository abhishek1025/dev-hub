import { QueryClient, useMutation } from "react-query";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";
import { showNotification } from "../alerts";
import { postRequest } from "../api";

const queryClient = new QueryClient();

const usePostAnswer = (setAnswer, refetch) => {
    return useMutation({
        mutationFn: (data) =>
            postRequest({
                endpoint: "/answers",
                data,
            }),
        onSuccess: (data) => {
            setAnswer("");
            refetch();
            // On posting the data, invalidating the old data
            queryClient.invalidateQueries(REACT_QUERY_KEYS.GET_QUESTION_BY_ID_KEY);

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
