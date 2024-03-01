import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ThreeDots } from "react-loader-spinner";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getRequest } from "../../utils";
import { QuestionCard } from "../cards";
import { NoDataComponent, PaginationButton } from "../ui";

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
                <NoDataComponent message="No questions found" imgWidth="md:w-[25%]" />
            )}

            <div className="space-y-5">
                {questions?.map((question) => (
                    <QuestionCard question={question} key={question._id} />
                ))}
            </div>

            {/* Pagination buttons */}
            <PaginationButton
                length={questions?.length}
                limit={LIMIT}
                page={page}
                setPage={setPage}
            />
        </div>
    );
};

export default QuestionsTab;
