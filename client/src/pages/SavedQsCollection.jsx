import { useQuery } from "react-query";
import REACT_QUERY_KEYS from "../constants/reactQueryKeys";

import {
    QSkeletonLoader,
    QuestionCard,
    NormalButton,
    ButtonWithHoverEffect,
} from "@components";

import { getRequest } from "@utils";
import { v4 as uuidv4 } from "uuid";
import { useEffect, useState } from "react";
import { useUserAuthContext, useDebounce } from "@utils/hooks";
import NO_QUESTIONS_IMG from "@assets/images/No_Questions.png";
import { Link } from "react-router-dom";

const SavedQsCollection = () => {
    const [page, setPage] = useState(1);
    const [searchText, setSearchText] = useState("");
    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const { currentUser } = useUserAuthContext();

    const {
        data: resData,
        isLoading,
        refetch: refetchSavedQuestions,
    } = useQuery({
        queryKey: [
            REACT_QUERY_KEYS.GET_SAVED_QUESTIONS_KEY,
            currentUser?._id,
            page,
            debouncedSearchTextValue,
        ],

        queryFn: ({ queryKey }) => {
            const [_key, userID, _page, searchText] = queryKey;
            return getRequest({
                endpoint: `/saved-questions/user/${userID}?page=${_page}&search=${searchText}`,
            });
        },
    });

    useEffect(() => {
        setPage(1);
    }, [debouncedSearchTextValue]);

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
            <h1 className="text-center md:text-left text-3xl font-bold mb-5 mt-3">
                Your saved Questions
            </h1>

            {/* SearchBox */}
            <section className="w-full mb-12 mt-10">
                <div className="flex bg-gray-200 rounded-3xl relative">
                    <div className="flex w-10 items-center justify-center p-6">
                        <svg
                            viewBox="0 0 20 20"
                            aria-hidden="true"
                            className="pointer-events-none absolute w-5 fill-gray-700 transition"
                        >
                            <path d="M16.72 17.78a.75.75 0 1 0 1.06-1.06l-1.06 1.06ZM9 14.5A5.5 5.5 0 0 1 3.5 9H2a7 7 0 0 0 7 7v-1.5ZM3.5 9A5.5 5.5 0 0 1 9 3.5V2a7 7 0 0 0-7 7h1.5ZM9 3.5A5.5 5.5 0 0 1 14.5 9H16a7 7 0 0 0-7-7v1.5Zm3.89 10.45 3.83 3.83 1.06-1.06-3.83-3.83-1.06 1.06ZM14.5 9a5.48 5.48 0 0 1-1.61 3.89l1.06 1.06A6.98 6.98 0 0 0 16 9h-1.5Zm-1.61 3.89A5.48 5.48 0 0 1 9 14.5V16a6.98 6.98 0 0 0 4.95-2.05l-1.06-1.06Z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        className="w-full bg-gray-200 pl-2 text-base outline-0 placeholder:font-normal placeholder-transparent placeholder:text-gray-700 rounded-3xl"
                        placeholder="Search Questions..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                </div>
            </section>

            <div className="space-y-7">
                {savedQuestions.map((savedQuestion) => (
                    <QuestionCard
                        question={savedQuestion.question}
                        key={uuidv4()}
                        refetchSavedQuestions={refetchSavedQuestions}
                    />
                ))}
            </div>

            {savedQuestions.length === 0 && (
                <div className="flex flex-col items-center gap-y-6">
                    <img src={NO_QUESTIONS_IMG} alt="Image" className="w-[35%]" />

                    <div className="text-center space-y-1">
                        <h2 className="text-lg font-bold">
                            NO QUESTION FOUND IN YOUR COLLECTIONS
                        </h2>
                        <p className="text-gray-600">
                            Save interesting questions to view them later <br /> and for
                            future reference!.
                        </p>
                    </div>

                    <div>
                        <Link to="/">
                            <ButtonWithHoverEffect type="button" className="px-8">
                                Explore Questions
                            </ButtonWithHoverEffect>
                        </Link>
                    </div>
                </div>
            )}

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
