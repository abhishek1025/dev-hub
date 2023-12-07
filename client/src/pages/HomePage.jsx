import { Link } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import { ButtonWithHoverEffect, QSkeletonLoader, QuestionCard } from "@components";
import { useGetQuestions, useDebounce } from "@utils/hooks";
import InfiniteScroll from "react-infinite-scroll-component";
import { getRequest } from "@utils";
import { useQuery } from "react-query";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import { useState } from "react";

const HomePage = () => {
    const [searchText, setSearchText] = useState("");

    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const {
        isLoading: areQuestionsFetching,
        data: resData,
        fetchNextPage,
        isSuccess,
        hasNextPage,
    } = useGetQuestions(debouncedSearchTextValue);

    const { isLoading: areTopQuestionsFetching, data: topQuestionResData } = useQuery({
        queryKey: "topQuestions",
        queryFn: () =>
            getRequest({
                endpoint: "/questions/top-questions",
            }),
    });

    const { isLoading: areTagsFetching, data: tagsResData } = useQuery({
        queryKey: "popularTags",
        queryFn: () => getRequest({ endpoint: "/tags" }),
    });

    if (areQuestionsFetching || areTopQuestionsFetching || areTagsFetching) {
        return (
            <div className="flex gap-x-7 border">
                <div className="flex-1 px-2 md:px-5 py-5 md:p-5 bg-white space-y-7">
                    <section className="flex items-center justify-center md:justify-between">
                        <h1 className="text-3xl font-bold">All Questions</h1>

                        <Link to="/ask-question">
                            <ButtonWithHoverEffect
                                className="hidden md:block px-7 rounded-3xl"
                                type="button"
                            >
                                Ask a question
                            </ButtonWithHoverEffect>
                        </Link>
                    </section>

                    {/* SearchBox */}
                    <section className="w-full mb-12 mt-10">
                        <div className="flex bg-gray-200 rounded-3xl">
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

                    <QSkeletonLoader />
                    <QSkeletonLoader />
                    <QSkeletonLoader />
                </div>

                <div className="w-[25%] bg-white border hidden lg:block p-6">
                    <SkeletonTheme baseColor="#c6c8cc">
                        <h1 className="text-xl font-bold">Top Questions</h1>

                        <div className="py-4 space-y-4 w-full">
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                        </div>

                        <h1 className="text-xl font-bold mt-10">Popular Tags</h1>

                        <div className="py-4 space-y-4">
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                            <Skeleton height="40px" width="100%" />
                        </div>
                    </SkeletonTheme>
                </div>
            </div>
        );
    }

    const questions = resData.pages;
    const topQuestions = topQuestionResData.data;
    const tags = tagsResData.data;

    const infiniteScrollHeight =
        window.innerHeight - (window.screen.width < 768 ? 180 : 150);

    return (
        <div className="flex gap-x-7">
            <div className="flex-1 px-2 md:px-5 py-5 md:py-3 bg-white">
                {isSuccess && (
                    <InfiniteScroll
                        dataLength={resData.pages.length * 5} //This is important field to render the next data
                        next={fetchNextPage}
                        hasMore={hasNextPage}
                        height={infiniteScrollHeight}
                        loader={
                            <div className="py-5">
                                <QSkeletonLoader />
                            </div>
                        }
                        endMessage={
                            <p style={{ textAlign: "center" }}>
                                <b>Yay! You have seen it all</b>
                            </p>
                        }
                    >
                        <section className="flex items-center justify-center md:justify-between">
                            <h1 className="text-3xl font-bold">All Questions</h1>

                            <Link to="/ask-question">
                                <ButtonWithHoverEffect
                                    className="hidden md:block px-7 rounded-3xl"
                                    type="button"
                                >
                                    Ask a question
                                </ButtonWithHoverEffect>
                            </Link>
                        </section>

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

                        <section className="space-y-7">
                            {questions.map((page) => {
                                return page.data.map((question) => (
                                    <QuestionCard key={uuidv4()} question={question} />
                                ));
                            })}
                        </section>
                    </InfiniteScroll>
                )}
            </div>

            <div className="w-[25%] bg-white border hidden lg:block p-6">
                <h1 className="text-xl font-bold">Top Questions</h1>
                <div className="py-4 space-y-2">
                    {topQuestions.map(({ questionTitle, _id }) => (
                        <div
                            key={uuidv4()}
                            className="hover:text-blue-700 hover:underline"
                        >
                            <Link to={`/questions/${_id}`}>
                                <p className="text-sm">
                                    {questionTitle.split(" ").length < 15
                                        ? questionTitle
                                        : `${questionTitle
                                              .split(" ")
                                              .slice(0, 12)
                                              .join(" ")} .......`}
                                </p>
                            </Link>
                        </div>
                    ))}
                </div>

                <h1 className="text-xl font-bold mt-10">Popular Tags</h1>

                <div className="py-4 space-y-3">
                    {tags.map(({ tagName, count }) => (
                        <div key={uuidv4()} className="flex items-center gap-x-5">
                            <p className="text-sm bg-black text-white py-1 px-4 rounded">
                                {tagName}
                            </p>
                            <p className="text-sm text-gray-600 space-x-2">
                                <span className="text-lg font-light">x</span>{" "}
                                <span>{count}</span>
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default HomePage;
