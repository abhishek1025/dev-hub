/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";

import { Option, Select } from "@material-tailwind/react";
import moment from "moment";
import Markdown from "react-markdown";
import { Link, useParams, useSearchParams } from "react-router-dom";
import rehypeRaw from "rehype-raw";

import { AiFillLike, AiOutlineClockCircle, AiOutlineLike } from "react-icons/ai";
import { BsBookmarkCheck, BsFillBookmarkCheckFill } from "react-icons/bs";
import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";

import {
    AnswerCard,
    ButtonWithHoverEffect,
    DescSkeletonLoader,
    Loader,
    NormalButton,
    TextEditor,
} from "@components";

import { hasUserVoted, showNotification } from "@utils";

import {
    useGetAnsByQuesID,
    useGetQuestionByID,
    usePostAnswer,
    useSubmitVote,
    useUserAuthContext,
} from "@utils/hooks";

const QuestionSummary = () => {
    // Number of answers fetching at once
    const LIMIT = 10;

    const screenWidth = window.screen.width;

    const ansCardWidth = screenWidth < 768 ? `${screenWidth * 0.92}px` : "100%";

    const QUERY_PARAMS_VALUE = {
        highestVotes: "-upVotes",
        lowestVotes: "upVotes",
        mostRecent: "-createdAt",
        oldest: "createdAt",
    };

    const { questionID } = useParams();
    const { currentUser } = useUserAuthContext();

    const [isQuesAddedInCollection, setIsQuesAddedInCollection] = useState(false);

    const [answer, setAnswer] = useState("");
    const [page, setPage] = useState(1);
    const [searchParams, setSearchParams] = useSearchParams();

    const sortBy =
        QUERY_PARAMS_VALUE[searchParams.get("sortBy")] || QUERY_PARAMS_VALUE.highestVotes;

    // Getting question data
    const {
        data: quesResData,
        isLoading: isQuestionLoading,
        refetch: refetchQuestion,
    } = useGetQuestionByID(questionID);

    // Geting answers of the question
    const {
        data: ansResData,
        isLoading: isAnsLoading,
        refetch: refetchAns,
    } = useGetAnsByQuesID(questionID, page, sortBy, LIMIT);

    // Posting new answer
    const { mutate: submitAnswer, isLoading: isPostAnsLoading } = usePostAnswer(
        setAnswer,
        refetchAns
    );

    // Voting the question
    const { mutate: submitVote, isLoading: isSubmitVoteLoading } = useSubmitVote(
        `/questions/${questionID}/vote`,
        refetchQuestion
    );

    useEffect(() => {
        if (searchParams.get("page")) {
            searchParams.set("page", page);
        } else {
            searchParams.append("page", page);
        }
        searchParams.delete("sortBy");
        setSearchParams(searchParams);
    }, [page]);

    // Func to post an answer
    const postAnswer = async () => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "error!",
                message: "You must be logged in to post an answer.",
            });
            return;
        }

        if (!answer || answer.split("").length < 50) {
            showNotification({
                icon: "error",
                title: "error!",
                message: "Minimum 50 characters is required",
            });
            return;
        }

        submitAnswer({
            userID: currentUser?._id,
            ansExplanation: answer,
            questionID,
        });
    };

    // Func to vote the question
    const voteQuestion = (newVotingStatus, userID) => async () => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "You must be logged in to vote the Question.",
            });
            return;
        }

        if (currentUser._id === userID) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "The user cannot vote his/her own Question.",
            });

            return;
        }

        submitVote({
            userID: currentUser._id,
            votingStatus: newVotingStatus,
        });

        // const res = await patchRequest({
        //     endpoint: `/questions/${questionID}/vote`,
        //     data: {
        //         userID: currentUser._id,
        //         votingStatus: newVotingStatus,
        //     },
        // });

        // setDisplayLoader(false);

        // if (res.ok) {
        //     showNotification({
        //         icon: "success",
        //         title: "Success!",
        //         message: res.message,
        //     });
        //     setQuestion(res.data);
        //     return;
        // }

        // showNotification({
        //     icon: "error",
        //     title: "Error!",
        //     message: res.message,
        // });
    };

    if (isQuestionLoading || isAnsLoading) {
        return <DescSkeletonLoader />;
    }

    const question = quesResData.data;
    // const answers = ansResData.pages[page - 1]?.data;
    const answers = ansResData.data;

    const {
        questionTitle,
        explanation,
        user,
        votes,
        upVotes,
        downVotes,
        createdAt,
        totalAnswers,
    } = question;

    const votingStatus = hasUserVoted(votes, currentUser?._id);

    const sortAnswers = async (value) => {
        if (searchParams.get("sortBy")) {
            searchParams.set("sortBy", value);
        } else {
            searchParams.append("sortBy", value);
        }

        setSearchParams(searchParams);
    };

    return (
        <>
            {(isPostAnsLoading || isSubmitVoteLoading) && <Loader />}

            <div
                className="bg-white p-5 rounded space-y-7"
                style={{
                    width: ansCardWidth,
                }}
            >
                {/* Header */}
                <section className="flex flex-col md:flex-row justify-between items-start gap-y-5 md:items-center flex-wrap">
                    <Link to="">
                        <div className="flex items-center  gap-x-2">
                            <div className="w-[20px] h-[20px] border border-blue-300 rounded-full">
                                <img
                                    src="https://avatars.githubusercontent.com/u/55258560?v=4"
                                    alt="user"
                                    className="w-full h-full rounded-full"
                                />
                            </div>
                            <p className="font-semibold text-sm">{user.name}</p>
                        </div>
                    </Link>

                    <div className="flex gap-x-7">
                        {/* Upvote */}
                        <div className="flex items-center gap-x-2">
                            {votingStatus === "upvote" ? (
                                <AiFillLike
                                    className="text-blue-700 text-2xl cursor-pointer"
                                    onClick={voteQuestion("upvote", user._id)}
                                />
                            ) : (
                                <AiOutlineLike
                                    className="text-blue-400 text-2xl cursor-pointer"
                                    onClick={voteQuestion("upvote", user._id)}
                                />
                            )}
                            <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                {upVotes}
                            </p>
                        </div>

                        {/* Downvote */}
                        <div className="flex items-center gap-x-2">
                            {votingStatus === "downvote" ? (
                                <AiFillLike
                                    className="text-blue-700 text-2xl cursor-pointer rotate-180"
                                    onClick={voteQuestion("downvote", user._id)}
                                />
                            ) : (
                                <AiOutlineLike
                                    className="text-blue-400 text-2xl cursor-pointer rotate-180"
                                    onClick={voteQuestion("downvote", user._id)}
                                />
                            )}
                            <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                {downVotes}
                            </p>
                        </div>

                        {/* Bookmarks */}
                        <div>
                            {isQuesAddedInCollection ? (
                                <BsFillBookmarkCheckFill
                                    className="text-blue-700 text-2xl cursor-pointer"
                                    onClick={() =>
                                        setIsQuesAddedInCollection((prev) => !prev)
                                    }
                                />
                            ) : (
                                <BsBookmarkCheck
                                    className="text-blue-400 text-2xl cursor-pointer"
                                    onClick={() =>
                                        setIsQuesAddedInCollection((prev) => !prev)
                                    }
                                />
                            )}
                        </div>
                    </div>
                </section>

                <div className="space-y-3">
                    {/* Question title */}
                    <h1 className="font-semibold text-2xl">{questionTitle}</h1>

                    {/* Question Statistics */}
                    <div className="flex flex-wrap gap-y-3 items-center gap-x-7">
                        <div className="flex items-center gap-x-1 text-sm">
                            <AiOutlineClockCircle />
                            {/* <span className="text-xs"> 10 Votes</span> */}
                            <span className="text-xs">
                                asked {moment(new Date(createdAt)).fromNow()}{" "}
                            </span>
                        </div>

                        <div className="flex items-center gap-x-1 text-sm">
                            <FaRegCommentDots />
                            <span className="text-xs">{totalAnswers} answers</span>
                        </div>

                        <div className="flex items-center gap-x-1 text-sm">
                            <HiOutlineEye />
                            <span className="text-xs">3.2K views</span>
                        </div>
                    </div>

                    {/* Question Explanation */}
                    <div className="unreset">
                        <div className="border-t mb-5" />

                        <Markdown rehypePlugins={[rehypeRaw]}>{explanation}</Markdown>

                        <div className="border-b mt-5" />
                    </div>

                    <div className="flex items-center justify-between py-8">
                        {/* Total number of answers */}
                        <h2 className="text-xl font-semibold text-blue-500">
                            {answers?.length} Answers
                        </h2>

                        {/* Answer filtering options */}
                        <div>
                            <Select
                                name=""
                                id=""
                                value={searchParams.get("sortBy")}
                                label="Sort Answers by"
                                onChange={sortAnswers}
                            >
                                <Option value="highestVotes">
                                    Highest Up Votes (Default)
                                </Option>
                                <Option value="lowestVotes">Lowest Up Votes</Option>
                                <Option value="mostRecent">Most recent</Option>
                                <Option value="oldest">Oldest</Option>
                            </Select>
                        </div>
                    </div>

                    <div className="">
                        {/* Answer Section */}
                        {answers &&
                            answers.map((answer) => (
                                <AnswerCard
                                    key={answer._id}
                                    answer={answer}
                                    refetch={refetchAns}
                                />
                            ))}
                    </div>

                    {/* Pagination buttons */}
                    <div className="flex items-center justify-center pb-8">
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

                            {answers?.length === LIMIT ? (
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

                    {/* Write Answer Section */}
                    <div className="space-y-7">
                        <h2 className="text-center md:text-left text-2xl font-semibold">
                            Write your answer here
                        </h2>

                        <TextEditor value={answer} setValue={setAnswer} height={400} />

                        <div>
                            <ButtonWithHoverEffect
                                type="button"
                                className="w-[200px] rounded-3xl"
                                onClick={postAnswer}
                            >
                                Post an answer
                            </ButtonWithHoverEffect>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default QuestionSummary;
