/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";

import { Option, Select } from "@material-tailwind/react";
import moment from "moment";
import Markdown from "react-markdown";
import { useQuery } from "react-query";
import { Link, useParams } from "react-router-dom";
import rehypeRaw from "rehype-raw";

import { AiFillLike, AiOutlineClockCircle, AiOutlineLike } from "react-icons/ai";
import { BsBookmarkCheck, BsFillBookmarkCheckFill } from "react-icons/bs";
import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";

import { v4 as uuidv4 } from "uuid";

import { ButtonWithHoverEffect } from "components/Buttons";
import Answer from "../components/AnswerCard";
import Loader from "../components/Loader";
import TextEditor from "../components/TextEditor";

import { showNotification } from "utils/alerts";
import useUserAuthContext from "utils/hooks/useUserAuthContext";
import { getRequest, patchRequest, postRequest } from "../utils/api";
import hasUserVoted from "../utils/checkUserVotingStatus";

const QuestionSummary = () => {
    const { questionID } = useParams();
    const { currentUser } = useUserAuthContext();
    const [displayLoader, setDisplayLoader] = useState(false);
    const [textEditorKey, setTextEditorKey] = useState(uuidv4());
    const [isQuesAddedInCollection, setIsQuesAddedInCollection] = useState(false);

    const [answer, setAnswer] = useState("");
    const [answers, setAnswers] = useState([]);

    const [question, setQuestion] = useState({});

    const {
        questionTitle,
        explanation,
        isQuestionClosed,
        user,
        votes,
        votesCount,
        createdAt,
    } = question;

    const votingStatus = hasUserVoted(votes, currentUser?._id);

    const { data: resData, isLoading } = useQuery("GetQuestionByID", () =>
        getRequest({ endpoint: `/questions/${questionID}` })
    );

    useEffect(() => {
        if (resData?.data?.answers) {
            setAnswers(resData.data.answers);
            setQuestion(resData.data.question);
        }
    }, [resData]);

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

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/answers",
            data: {
                userID: currentUser?._id,
                ansExplanation: answer,
                questionID,
            },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });
            setAnswer("");
            setAnswers((prevAnswers) => [
                ...prevAnswers,
                { ...res.data, user: currentUser },
            ]);
            setTextEditorKey(uuidv4());
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    const voteQuestion = (newVotingStatus, userID) => async () => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "You must be logged in to vote the answer.",
            });
            return;
        }

        if (currentUser._id === userID) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "The user cannot vote his/her own answer.",
            });

            return;
        }

        setDisplayLoader(true);

        const res = await patchRequest({
            endpoint: `/questions/${questionID}/vote`,
            data: {
                userID: currentUser._id,
                votingStatus: newVotingStatus,
            },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });
            setQuestion(res.data);
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    if (isLoading) {
        return <Loader />;
    }

    return (
        <>
            {displayLoader && <Loader />}

            {Object.keys(question).length !== 0 && (
                <div className="bg-white p-5 rounded space-y-7">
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
                                    {votesCount.upVotes}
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
                                    {votesCount.downVotes}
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
                                <span className="text-xs">{answers.length} answers</span>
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
                                {answers.length} Answers
                            </h2>

                            {/* Answer filtering options */}
                            <div>
                                <Select name="" id="" label="Sort Answers by">
                                    <Option value="Highest votes">
                                        Highest Votes (Default)
                                    </Option>
                                    <Option value="">Lowest Votes</Option>
                                    <Option value="">Most recent</Option>
                                    <Option value="">Oldest</Option>
                                </Select>
                            </div>
                        </div>

                        {/* Answer Section */}
                        {answers.map((answer) => (
                            <Answer key={answer._id} answer={answer} />
                        ))}

                        {/* Write Answer Section */}
                        <div className="space-y-7">
                            <h2 className="text-xl font-semibold">
                                Write your answer here
                            </h2>

                            <TextEditor
                                onEditorChange={(ans, editor) => setAnswer(ans)}
                                height={400}
                                key={textEditorKey}
                            />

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
            )}
        </>
    );
};

export default QuestionSummary;
