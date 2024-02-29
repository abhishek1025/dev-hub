import { Button, Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { AiOutlineLike } from "react-icons/ai";
import Markdown from "react-markdown";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import rehypeRaw from "rehype-raw";
import { v4 as uuid } from "uuid";
import { getRequest } from "../../utils";
import { NoDataComponent, ThreeDotsLoaderForTabs } from "../ui";
import { useState } from "react";

const AnswersTab = () => {
    const { userID } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const [page, setPage] = useState(1);
    const LIMIT = 4;
    const navigate = useNavigate();

    const sortBy = searchParams.get("sortBy") || "highestVotes";

    const QUERY_PARAMS_VALUE = {
        highestVotes: "-upVotes",
        newest: "-createdAt",
    };

    const { data: answers, isLoading } = useQuery({
        queryKey: [QUERY_PARAMS_VALUE[sortBy], page, "answers", userID],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/answers/user/${userID}?sortBy=${queryKey[0]}&limit=${LIMIT}&page=${queryKey[1]}`,
            });

            return res?.data || [];
        },
    });

    return (
        <div>
            {/* Tabs */}
            <div className="flex justify-end">
                <div className="border border-gray-500 rounded-md text-sm mb-7 overflow-hidden">
                    <button
                        className={`border-r border-gray-500  px-2 py-1 ${
                            searchParams.get("sortBy") === "highestVotes" && "bg-gray-300"
                        }`}
                        onClick={() => navigate("?tab=Answers&sortBy=highestVotes")}
                    >
                        Top Voted
                    </button>
                    <button
                        className={`px-2 py-1  ${
                            searchParams.get("sortBy") === "newest" && "bg-gray-300"
                        }`}
                        onClick={() => navigate("?tab=Answers&sortBy=newest")}
                    >
                        Newest
                    </button>
                </div>
            </div>

            {/* Loader */}
            {isLoading && <ThreeDotsLoaderForTabs />}

            {/* Display Image if there is no answers posted by user */}
            {answers?.length === 0 && (
                <NoDataComponent message="No Answers found" imgWidth="md:w-[25%]" />
            )}

            {/* Answers Printing */}
            <div className="space-y-8">
                {answers?.map(
                    ({ question, ansExplanation, upVotes, downVotes, createdAt }) => (
                        <div className="border  px-2 md:px-4 py-3 rounded" key={uuid()}>
                            <div>
                                <div className="flex justify-between flex-wrap gap-x-2 mb-3 md:mb-0">
                                    {/* Votes */}
                                    <div className="flex gap-x-5 mb-2">
                                        <div className="flex items-center gap-x-1 text-md">
                                            <AiOutlineLike />
                                            <span className="text-xs">
                                                {upVotes} Votes
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-x-1 text-md">
                                            <AiOutlineLike className="rotate-180" />
                                            <span className="text-xs">
                                                {downVotes} Votes
                                            </span>
                                        </div>
                                    </div>

                                    {/* Answered time */}
                                    <p className="text-sm">
                                        Answered on{" "}
                                        {format(
                                            new Date(createdAt),
                                            "MMMM dd, yyyy hh:mm:ss a"
                                        )}
                                    </p>
                                </div>

                                {/* Question title */}
                                <Link to={`/profile/${userID}/question/${question?._id}`}>
                                    <h2 className="text-lg font-bold line-clamp-1">
                                        {question?.questionTitle}
                                    </h2>
                                </Link>
                            </div>

                            <h2 className="font-bold underline mt-3">Your Answer</h2>

                            <div className="unreset line-clamp-6 text-sm">
                                <Markdown rehypePlugins={[rehypeRaw]}>
                                    {ansExplanation}
                                </Markdown>
                            </div>

                            <Link to={`/profile/${userID}/question/${question?._id}`}>
                                <p className="text-blue-600 underline my-5">
                                    Read more...
                                </p>
                            </Link>
                        </div>
                    )
                )}
            </div>

            {/* Pagination buttons */}
            {((page === 1 && answers?.length === LIMIT) || page !== 1) && (
                <div className="flex items-center justify-between py-8">
                    <Typography
                        variant="paragraph"
                        color="blue-gray"
                        className="font-semibold"
                    >
                        Page {page}
                    </Typography>

                    <div className="flex gap-2">
                        <Button
                            variant="outlined"
                            type="button"
                            size="sm"
                            onClick={() =>
                                page !== 1 && setPage((prevPage) => prevPage - 1)
                            }
                            disabled={page === 1}
                        >
                            Previous
                        </Button>

                        <Button
                            type="button"
                            variant="outlined"
                            size="sm"
                            onClick={() =>
                                answers?.length === LIMIT &&
                                setPage((prevPage) => prevPage + 1)
                            }
                            disabled={answers?.length !== LIMIT}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnswersTab;
