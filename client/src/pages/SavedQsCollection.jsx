import { useQuery } from "react-query";
import REACT_QUERY_KEYS from "../constants/reactQueryKeys";
import { QSkeletonLoader, QuestionCard, NormalButton } from "@components";
import { getRequest } from "@utils";
import { v4 as uuidv4 } from "uuid";
import { useState } from "react";
import { useUserAuthContext } from "@utils/hooks";

const SavedQsCollection = () => {
    const [page, setPage] = useState(1);

    const { currentUser } = useUserAuthContext();

    const {
        data: resData,
        isLoading,
        refetch: refetchSavedQuestions,
    } = useQuery({
        queryKey: [REACT_QUERY_KEYS.GET_SAVED_QUESTIONS_KEY, currentUser?._id, page],

        queryFn: ({ queryKey }) => {
            const [_key, userID, _page] = queryKey;
            return getRequest({
                endpoint: `/saved-questions/user/${userID}?page=${_page}`,
            });
        },
    });

    if (isLoading || !currentUser) {
        return (
            <div className="px-2 md:px-5 py-5 md:py-3 bg-white">
                <h1 className="text-3xl font-bold mb-5 mt-3">Your saved Questions</h1>

                <div className="space-y-7">
                    <QSkeletonLoader />
                    <QSkeletonLoader />
                </div>
            </div>
        );
    }

    const savedQuestions = resData.data || [];

    return (
        <div className="px-2 md:px-5 py-5 md:py-3 bg-white">
            <h1 className="text-3xl font-bold mb-5 mt-3">Your saved Questions</h1>

            <div className="space-y-7">
                {savedQuestions.map((savedQuestion) => (
                    <QuestionCard
                        question={savedQuestion.question}
                        key={uuidv4()}
                        refetchSavedQuestions={refetchSavedQuestions}
                    />
                ))}
            </div>

            {/* Pagination buttons */}
            {((page === 1 && savedQuestions?.length === 10) || page !== 1) && (
                <div className="flex items-center justify-center pb-4 mt-8">
                    <div className="flex gap-x-10 items-center">
                        {page === 1 ? (
                            <NormalButton
                                type="button"
                                className="w-[100px] bg-blue-400 hover:bg-blue-400 cursor-not-allowed"
                                onClick={() => null}
                            >
                                Prev
                            </NormalButton>
                        ) : (
                            <NormalButton
                                type="button"
                                className="w-[100px]"
                                onClick={() => {
                                    setPage((prevPage) => prevPage - 1);
                                }}
                            >
                                Prev
                            </NormalButton>
                        )}
                        <p className="text-2xl">{page}</p>

                        {savedQuestions?.length === 10 ? (
                            <NormalButton
                                type="button"
                                className="w-[100px]"
                                onClick={() => {
                                    setPage((prevPage) => prevPage + 1);
                                }}
                            >
                                Next
                            </NormalButton>
                        ) : (
                            <NormalButton
                                type="button"
                                className="w-[100px] bg-blue-400 hover:bg-blue-400 cursor-not-allowed"
                                onClick={() => null}
                            >
                                Next
                            </NormalButton>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SavedQsCollection;
