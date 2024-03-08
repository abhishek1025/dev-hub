import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getRequest } from "../../utils";
import { NoDataComponent, PaginationButton, ThreeDotsLoaderForTabs } from "../ui";
import { PostCard } from "..";
import { v4 as uuid } from "uuid";

const PostsTab = () => {
    const { userID } = useParams();
    const [page, setPage] = useState(1);
    const LIMIT = 4;
    const [searchParams, setSearchParams] = useSearchParams();

    const sortBy = searchParams.get("sortBy") || "mostRead";

    const QUERY_PARAMS_VALUE = {
        mostRead: "-viewsCount",
        newest: "-createdAt",
    };

    const { data: posts, isLoading } = useQuery({
        queryKey: [QUERY_PARAMS_VALUE[sortBy], page, userID, "GET OWN POSTS"],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/posts/mentor/${userID}?sortBy=${queryKey[0]}&limit=${LIMIT}&page=${queryKey[1]}`,
            });

            return res?.data || [];
        },
    });

    const navigate = useNavigate();

    return (
        <div>
            {/* Tabs */}
            <div className="flex justify-end">
                <div className="border border-gray-500 rounded-md text-sm mb-7 overflow-hidden">
                    <button
                        className={`border-r border-gray-500  px-2 py-1 ${
                            searchParams.get("sortBy") === "mostRead" && "bg-gray-300"
                        }`}
                        onClick={() => navigate("?tab=Posts&sortBy=mostRead")}
                    >
                        Most Read
                    </button>
                    <button
                        className={`px-2 py-1  ${
                            searchParams.get("sortBy") === "newest" && "bg-gray-300"
                        }`}
                        onClick={() => navigate("?tab=Posts&sortBy=newest")}
                    >
                        Newest
                    </button>
                </div>
            </div>
            <div>
                {/* Loader */}
                {isLoading && <ThreeDotsLoaderForTabs />}
            </div>

            {/* Display Image if there is no events posted by user */}
            {posts?.length === 0 && (
                <NoDataComponent message="No Posts found" imgWidth="md:w-[25%]" />
            )}

            <div className="space-y-5">
                {posts?.map((post) => {
                    return <PostCard post={post} key={uuid()} />;
                })}
            </div>

            {/* Pagination buttons */}
            <PaginationButton
                length={posts?.length}
                limit={LIMIT}
                page={page}
                setPage={setPage}
            />
        </div>
    );
};

export default PostsTab;
