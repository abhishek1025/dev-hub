import { useQuery } from "react-query";
import { getRequest } from "../api";
import REACT_QUERY_KEYS from "../../constants/reactQueryKeys";

const useGetQuestions = () => {
    return useQuery({
        queryKey: [REACT_QUERY_KEYS.GET_QUESTIONS_KEY],
        queryFn: () => getRequest({ endpoint: "/questions" }),
    });
};

export default useGetQuestions;
