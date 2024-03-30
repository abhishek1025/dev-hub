import { Button, Input } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import InfiniteScroll from "react-infinite-scroll-component";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import {
    ButtonWithHoverEffect,
    NoDataComponent,
    PageTitle,
    QSkeletonLoader,
    QuestionCard,
} from "../components";
import { getRequest, useDebounce, useGetQuestions } from "../utils";

const HomePage = () => {
    const [searchText, setSearchText] = useState("");
    const [searchParams, setSearchParams] = useSearchParams("");
    const navigate = useNavigate();

    const searchParamValue = searchParams.get("filter");

    const debouncedSearchTextValue = useDebounce(searchText, 1000);

    const {
        isLoading: areQuestionsFetching,
        data: resData,
        fetchNextPage,
        isSuccess,
        hasNextPage,
    } = useGetQuestions(debouncedSearchTextValue, searchParamValue);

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

    const handleSearchParams = (params) => () => {
        if (searchParamValue && searchParamValue === params) {
            navigate("/");
        } else {
            navigate(`/?filter=${params}`);
        }
    };

    if (areQuestionsFetching || areTopQuestionsFetching || areTagsFetching) {
        return (
            <div className="flex gap-x-7 border">
                <div className="flex-1 px-2 md:px-5 py-5 md:pt-3 bg-white space-y-7">
                    <div>
                        <section className="flex flex-col md:flex-row items-center justify-center md:justify-between">
                            {/* <h1 className="text-3xl font-bold">All Questions</h1> */}

                            <PageTitle title="All Questions" />

                            <div className="flex items-center gap-x-3 md:mr-3 w-full md:w-auto">
                                <section className="w-full my-8">
                                    <Input
                                        type="text"
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        icon={<FaSearch />}
                                        label="Search Questions"
                                    />
                                </section>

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

                        <div className="mb-6 flex gap-x-3 gap-y-2">
                            <Button
                                color="black"
                                variant={`${
                                    searchParamValue === "newest" ? "filled" : "outlined"
                                }`}
                                size="sm"
                                onClick={handleSearchParams("newest")}
                            >
                                Newest
                            </Button>
                            <Button
                                color="black"
                                variant={`${
                                    searchParamValue === "recommended"
                                        ? "filled"
                                        : "outlined"
                                }`}
                                size="sm"
                                onClick={handleSearchParams("recommended")}
                            >
                                Recommended
                            </Button>

                            <Button
                                color="black"
                                variant={`${
                                    searchParamValue === "unanswered"
                                        ? "filled"
                                        : "outlined"
                                }`}
                                size="sm"
                                onClick={handleSearchParams("unanswered")}
                            >
                                Unanswered
                            </Button>
                        </div>
                    </div>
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
                                <div>
                                    <NoDataComponent message="No questions found" />
                                </div>
                            ) : resData.pages.length * 10 > 10 ? (
                                <p className="text-center mt-8">
                                    <b>Yay! You have seen it all</b>
                                </p>
                            ) : (
                                <div></div>
                            )
                        }
                    >
                        <section className="flex flex-col md:flex-row items-center justify-center md:justify-between">
                            <h1 className="text-3xl font-bold">All Questions</h1>

                            <div className="flex items-center gap-x-3 md:mr-3 w-full md:w-auto">
                                <section className="w-full my-8">
                                    <Input
                                        type="text"
                                        value={searchText}
                                        onChange={(e) => setSearchText(e.target.value)}
                                        icon={<FaSearch />}
                                        label="Search Questions"
                                    />
                                </section>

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

                        <div className="mb-6 flex gap-x-3 gap-y-2">
                            <Button
                                color="black"
                                variant={`${
                                    searchParamValue === "newest" ? "filled" : "outlined"
                                }`}
                                size="sm"
                                onClick={handleSearchParams("newest")}
                            >
                                Newest
                            </Button>
                            <Button
                                color="black"
                                variant={`${
                                    searchParamValue === "recommended"
                                        ? "filled"
                                        : "outlined"
                                }`}
                                size="sm"
                                onClick={handleSearchParams("recommended")}
                            >
                                Recommended
                            </Button>

                            <Button
                                color="black"
                                variant={`${
                                    searchParamValue === "unanswered"
                                        ? "filled"
                                        : "outlined"
                                }`}
                                size="sm"
                                onClick={handleSearchParams("unanswered")}
                            >
                                Unanswered
                            </Button>
                        </div>

                        {questions[0].data.length !== 0 && (
                            <>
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
                                    <p className="text-sm line-clamp-2">
                                        {questionTitle}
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
