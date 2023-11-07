import { QueryClient, useMutation } from "react-query";
import { patchRequest } from "../api";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";
import { showNotification } from "../alerts";

const queryClient = new QueryClient();

const useSubmitVote = (endpoint, refetch) => {
    return useMutation({
        mutationFn: (data) => patchRequest({ endpoint, data }),

        onSuccess: (data) => {
            refetch();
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

export default useSubmitVote;
