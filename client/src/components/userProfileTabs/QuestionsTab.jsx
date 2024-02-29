import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getRequest } from "../../utils";
import { QuestionCard } from "../cards";
import { NoDataComponent } from "../ui";
import { ThreeDots } from "react-loader-spinner";
import { useState } from "react";
import { Button, Typography } from "@material-tailwind/react";

const QuestionsTab = () => {
    const { userID } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const [page, setPage] = useState(1);
    const LIMIT = 5;
    const navigate = useNavigate();

    const sortBy = searchParams.get("sortBy") || "highestVotes";

    const QUERY_PARAMS_VALUE = {
        highestVotes: "-upVotes",
        newest: "-createdAt",
    };

    const { data: questions, isLoading } = useQuery({
        queryKey: [QUERY_PARAMS_VALUE[sortBy], page, "questions", userID],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/questions/user/${userID}?sortBy=${queryKey[0]}&limit=${LIMIT}&page=${queryKey[1]}`,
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
                        onClick={() => navigate("?tab=Questions&sortBy=highestVotes")}
                    >
                        Top Voted
                    </button>
                    <button
                        className={`px-2 py-1  ${
                            searchParams.get("sortBy") === "newest" && "bg-gray-300"
                        }`}
                        onClick={() => navigate("?tab=Questions&sortBy=newest")}
                    >
                        Newest
                    </button>
                </div>
            </div>

            {/* Loader */}
            {isLoading && (
                <div className="h-[250px] flex items-center justify-center">
                    <ThreeDots
                        visible={true}
                        height="100"
                        width="100"
                        radius="9"
                        color="black"
                        ariaLabel="three-dots-loading"
                        wrapperStyle={{}}
                        wrapperClass=""
                    />
                </div>
            )}

            {questions?.length === 0 && (
                <NoDataComponent
                    message="No questions found"
                    imgWidth="md:w-[25%]"
                />
            )}

            <div className="space-y-5">
                {questions?.map((question) => (
                    <QuestionCard question={question} key={question._id} />
                ))}
            </div>

            {/* Pagination buttons */}
            {((page === 1 && questions?.length === LIMIT) || page !== 1) && (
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
                                questions?.length === LIMIT &&
                                setPage((prevPage) => prevPage + 1)
                            }
                            disabled={questions?.length !== LIMIT}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuestionsTab;
