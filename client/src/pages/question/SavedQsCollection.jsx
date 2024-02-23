import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { REACT_QUERY_KEYS } from "@constants";

import { QSkeletonLoader, QuestionCard, ButtonWithHoverEffect } from "@components";

import { getRequest } from "@utils";
import { v4 as uuidv4 } from "uuid";
import { useEffect, useState } from "react";
import { useUserAuthContext, useDebounce } from "@utils/hooks";
import NO_QUESTIONS_IMG from "@assets/images/No_Questions.png";
import { Link } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { Button, Input, Typography } from "@material-tailwind/react";
import { PageTitle } from "../../components";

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
        placeholderData: keepPreviousData,
    });

    useEffect(() => {
        setPage(1);
    }, [debouncedSearchTextValue]);

    if (isLoading || !currentUser) {
        return (
            <div className="px-2 md:px-5 py-5 md:py-3 bg-white">
                <div className="flex items-center justify-between pb-4">
                    {/* <h1 className="text-center md:text-left text-3xl font-bold mb-5 mt-3"></h1> */}

                    <PageTitle
                        title="Saved Questions"
                        className="text-center md:text-left mb-5 mt-3"
                    />

                    {/* SearchBox */}
                    <div className="w-[30%]">
                        <Input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            icon={<FaSearch />}
                            label="Search Questions"
                        />
                    </div>
                </div>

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
            <div className="flex flex-col md:flex-row items-center justify-between pb-8 md:pb-5">
                <h1 className="text-center md:text-left text-3xl font-bold mb-5 mt-3">
                    Saved Questions
                </h1>

                {/* SearchBox */}
                <div className="w-full md:w-[30%]">
                    <Input
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        icon={<FaSearch />}
                        label="Search Questions"
                    />
                </div>
            </div>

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

            {/* <div className="flex items-center justify-center pb-4 mt-8">
                    <div className="flex gap-x-10 items-center">
                        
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
                </div> */}

            {/* Pagination buttons */}
            {((page === 1 && savedQuestions?.length === 10) || page !== 1) && (
                <div className="flex items-center justify-between py-8">
                    <Typography variant="p" color="blue-gray" className="font-semibold">
                        Page {page}
                    </Typography>
                    <div className="flex gap-2">
                        {page === 1 ? (
                            <Button
                                variant="outlined"
                                type="button"
                                size="sm"
                                disabled={true}
                                onClick={() => null}
                            >
                                Previous
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant="outlined"
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                        setPage((prevPage) => prevPage - 1);
                                    }}
                                >
                                    Previous
                                </Button>
                            </>
                        )}

                        {savedQuestions?.length !== 10 ? (
                            <Button
                                type="button"
                                variant="outlined"
                                size="sm"
                                onClick={() => null}
                                disabled={true}
                            >
                                Next
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outlined"
                                size="sm"
                                onClick={() => {
                                    setPage((prevPage) => prevPage + 1);
                                }}
                            >
                                Next
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SavedQsCollection;
