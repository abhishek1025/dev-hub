import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getRequest } from "../../utils";
import { NoDataComponent, ThreeDotsLoaderForTabs } from "../ui";

const TagsTab = () => {
    const { userID } = useParams();
    const { data: tags, isLoading } = useQuery({
        queryKey: [userID, "tags"],
        queryFn: async () => {
            const response = await getRequest({
                endpoint: `/users/${userID}/tags`,
            });
            return response?.data || [];
        },
    });

    return (
        <div className="my-6">
            {isLoading && <ThreeDotsLoaderForTabs />}

            {tags?.length === 0 && (
                <NoDataComponent message="NO TAGS FOUND" imgWidth="md:w-[25%]" />
            )}

            <div className="flex gap-x-11 flex-wrap gap-y-5">
                {tags?.map(({ tagName, count }) => {
                    return (
                        <div
                            key={tagName}
                            className="flex items-center gap-x-4 border border-gray-400 px-2 rounded-md"
                        >
                            <p className="text-sm rounded">{tagName}</p>
                            <p className="text-sm text-gray-600 space-x-2">
                                <span className="text-lg font-light">x</span>{" "}
                                <span>{count}</span>
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TagsTab;
