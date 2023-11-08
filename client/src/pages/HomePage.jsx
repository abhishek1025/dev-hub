import { Link } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import { ButtonWithHoverEffect, QSkeletonLoader, QuestionCard } from "@components";
import { useGetQuestions } from "@utils/hooks";
import InfiniteScroll from "react-infinite-scroll-component";

const HomePage = () => {
    const {
        isLoading,
        data: resData,
        fetchNextPage,
        isSuccess,
        hasNextPage,
    } = useGetQuestions();

    if (isLoading) {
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

                    <QSkeletonLoader />
                    <QSkeletonLoader />
                    <QSkeletonLoader />
                </div>
                <div className="w-[24%] bg-white border hidden lg:block"></div>
            </div>
        );
    }

    const questions = resData.pages;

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
                        <section className="mt-4 space-y-7">
                            {questions.map((page) => {
                                return page.data.map((question) => (
                                    <QuestionCard key={uuidv4()} question={question} />
                                ));
                            })}
                        </section>
                    </InfiniteScroll>
                )}
            </div>

            <div className="w-[24%] bg-white border hidden lg:block">
                <h1 className="text-x">Top Questions</h1>
            </div>
        </div>
    );
};

export default HomePage;
