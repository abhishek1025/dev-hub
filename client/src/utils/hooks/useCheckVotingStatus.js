import { useQuery } from "@tanstack/react-query";
import { getRequest } from "../api";

const useCheckVotingStatus = ({ endpoint, enabled }) => {
    return useQuery({
        queryKey: ["VotingStatus", endpoint],
        queryFn: async () => {
            const res = await getRequest({
                endpoint,
            });
            return res?.data || {};
        },
        enabled,
    });
};

export default useCheckVotingStatus;
