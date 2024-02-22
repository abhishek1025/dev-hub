import { Link } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import {
    ButtonWithHoverEffect,
    QSkeletonLoader,
    QuestionCard,
    PageTitle,
} from "@components";
import { useGetQuestions, useDebounce } from "@utils/hooks";
import InfiniteScroll from "react-infinite-scroll-component";
import { getRequest } from "@utils";
import { useQuery } from "@tanstack/react-query";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { Input } from "@material-tailwind/react";
import NoDataImage from "@assets/images/NoDataImage.png";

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
        queryKey: ["topQuestions"],
        queryFn: () =>
            getRequest({
                endpoint: "/questions/top-questions",
            }),
    });

    const { isLoading: areTagsFetching, data: tagsResData } = useQuery({
        queryKey: ["popularTags"],
        queryFn: () => getRequest({ endpoint: "/tags" }),
    });

    if (areQuestionsFetching || areTopQuestionsFetching || areTagsFetching) {
        return (
            <div className="flex gap-x-7 border">
                <div className="flex-1 px-2 md:px-5 py-5 md:p-5 bg-white space-y-7">
                    <section className="flex items-center justify-center md:justify-between">
                        {/* <h1 className="text-3xl font-bold">All Questions</h1> */}

                        <PageTitle title="All Questions" />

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
                    <section className="w-full my-8">
                        <Input
                            type="text"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            icon={<FaSearch />}
                            label="Search Questions"
                        />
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
        window.innerHeight - (window.screen.width < 768 ? 180 : 180);

    console.log(questions[0].data.length > 3);

    return (
        <div className="flex gap-x-7">
            <div className="flex-1 px-2 md:px-5 py-5 md:pt-3 bg-white">
                {isSuccess && (
                    <InfiniteScroll
                        dataLength={resData.pages.length * 10} //This is important field to render the next data
                        next={fetchNextPage}
                        hasMore={hasNextPage}
                        height={infiniteScrollHeight}
                        className="overflow-scroll"
                        loader={
                            <div className="py-5">
                                <QSkeletonLoader />
                            </div>
                        }
                        endMessage={
                            questions[0].data.length === 0 ? (
                                <div className="mt-8 flex justify-center flex-col items-center">
                                    <img
                                        src={NoDataImage}
                                        alt="No Data"
                                        className="w-full md:w-[40%]"
                                    />
                                    <div className="text-center space-y-1 mt-5">
                                        <h2 className="text-lg font-bold">
                                            NO QUESTIONS HAS BEEN POSTED IN THIS PLATFORM
                                            AT THE MOMENT
                                        </h2>
                                        <p className="text-gray-600">
                                            Be the first user to post a question !!!
                                        </p>
                                    </div>
                                </div>
                            ) : questions[0].data.length > 3 ? (
                                <p style={{ textAlign: "center" }}>
                                    <b>Yay! You have seen it all</b>
                                </p>
                            ) : (
                                <div></div>
                            )
                        }
                    >
                        <section className="flex items-center justify-center md:justify-between">
                            <h1 className="text-3xl font-bold">All Questions</h1>

                            <div className="flex items-center gap-x-3 mr-3">
                                <Link to="/ask-question">
                                    <ButtonWithHoverEffect
                                        className="hidden md:block px-7 rounded-3xl text-sm w-40"
                                        type="button"
                                    >
                                        Ask a Question
                                    </ButtonWithHoverEffect>
                                </Link>
                            </div>
                        </section>

                        {questions[0].data.length !== 0 && (
                            <>
                                <section className="w-full my-8">
                                    <Input
                                        type="text"
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        icon={<FaSearch />}
                                        label="Search Questions"
                                    />
                                </section>

                                <section className="space-y-7">
                                    {questions.map((page) => {
                                        return page.data.map((question) => (
                                            <QuestionCard
                                                key={uuidv4()}
                                                question={question}
                                            />
                                        ));
                                    })}
                                </section>
                            </>
                        )}
                    </InfiniteScroll>
                )}
            </div>

            {/* Right Sidebar */}
            {(topQuestions.length !== 0 || tags.length !== 0) && (
                <div className="w-[25%] bg-white border hidden lg:block p-6 pb-0">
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

                    <h1 className="text-xl font-bold">Popular Tags</h1>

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
            )}
        </div>
    );
};

export default HomePage;
