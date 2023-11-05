import moment from "moment";
import { AiOutlineLike } from "react-icons/ai";
import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";
import { Link } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import { ButtonWithHoverEffect } from "@components";

import { useGetQuestions } from "@utils/hooks";
import { QSkeletonLoader } from "@components/SkeletonLoaders";

const HomePage = () => {
    const { isLoading, data: resData } = useGetQuestions();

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

    const questions = resData?.data;

    const countVotes = (votes) => {
        const upVotes = votes.filter((vote) => vote.votingStatus === "upvote").length;
        const downVotes = votes.filter((vote) => vote.votingStatus === "downvote").length;

        return {
            upVotes,
            downVotes,
        };
    };

    return (
        <div className="flex gap-x-7">
            <div className="flex-1 px-2 md:px-5 py-5 md:p-5 bg-white">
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

                <section className="space-y-7 mt-5">
                    {questions.map(
                        ({
                            _id,
                            questionTitle,
                            votes,
                            tags,
                            user,
                            createdAt,
                            answersCount,
                        }) => {
                            return (
                                <div
                                    key={uuidv4()}
                                    className="border bg-gray-100 px-2 md:px-4 py-3 space-y-7 md:space-y-5 rounded"
                                >
                                    <Link to={`/questions/${_id}`}>
                                        <h2 className="text-lg font-semibold">
                                            {questionTitle}
                                        </h2>
                                    </Link>

                                    {/* Tags */}
                                    <section className="flex flex-wrap gap-x-4 gap-y-3">
                                        {tags.map((tag) => (
                                            <section
                                                className="border bg-white text-xs rounded-3xl py-2 px-6 inline-flex"
                                                key={uuidv4()}
                                            >
                                                <p>{tag}</p>
                                            </section>
                                        ))}
                                    </section>

                                    {/* Bottom Sec */}
                                    <section className="flex flex-col lg:flex-row gap-y-4 lg:items-center justify-between">
                                        {/* Question Statistics */}
                                        <div className="flex items-center gap-x-7">
                                            <div className="flex items-center gap-x-1 text-md">
                                                <AiOutlineLike />
                                                <span className="text-xs">
                                                    {" "}
                                                    {countVotes(votes).upVotes} Votes
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-x-1 text-sm">
                                                <FaRegCommentDots />
                                                <span className="text-xs">
                                                    {" "}
                                                    {answersCount} answers
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-x-1 text-sm">
                                                <HiOutlineEye />
                                                <span className="text-xs">
                                                    2.2K views
                                                </span>
                                            </div>
                                        </div>

                                        {/* User Info */}
                                        <div className="flex gap-x-2 items-center flex-wrap">
                                            <Link to="">
                                                <div className="flex items-center  gap-x-2">
                                                    <div className="w-[20px] h-[20px] border border-blue-300 rounded-full">
                                                        <img
                                                            src="https://avatars.githubusercontent.com/u/55258560?v=4"
                                                            alt="user"
                                                            className="w-full h-full rounded-full"
                                                        />
                                                    </div>
                                                    <p className="font-semibold text-sm">
                                                        {user.name}
                                                    </p>
                                                </div>
                                            </Link>

                                            <div>|</div>

                                            <p className="text-xs">
                                                asked{" "}
                                                {moment(new Date(createdAt)).fromNow()}{" "}
                                            </p>
                                        </div>
                                    </section>
                                </div>
                            );
                        }
                    )}
                </section>
            </div>

            <div className="w-[24%] bg-white border hidden lg:block"></div>
        </div>
    );
};

export default HomePage;
