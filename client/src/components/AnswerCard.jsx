/* eslint-disable react/prop-types */
import moment from "moment";
import { useEffect, useState } from "react";
import { AiFillLike, AiOutlineClockCircle, AiOutlineLike } from "react-icons/ai";
import Markdown from "react-markdown";
import { Link } from "react-router-dom";
import rehypeRaw from "rehype-raw";
import hasUserVoted from "../utils/checkUserVotingStatus";
import useUserAuthContext from "utils/hooks/useUserAuthContext";
import { showNotification } from "utils/alerts";
import { patchRequest } from "../utils/api";
import Loader from "./Loader";

const Answer = ({ answer }) => {
    const [answerData, setAnswerData] = useState(answer);
    const [displayLoader, setDisplayLoader] = useState(false);

    const {
        _id: answerID,
        ansExplanation,
        user,
        votesCount,
        votes,
        createdAt,
    } = answerData;

    const { currentUser } = useUserAuthContext();

    const votingStatus = hasUserVoted(votes, currentUser?._id);

    const voteAnswer = (newVotingStatus) => async () => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "You must be logged in to vote the answer.",
            });
            return;
        }

        if (currentUser._id === user._id) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "The user cannot vote his/her own answer.",
            });

            return;
        }

        setDisplayLoader(true);

        const res = await patchRequest({
            endpoint: `/answers/${answerID}/vote`,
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
            setAnswerData(res.data);
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    return (
        <>
            {displayLoader && <Loader />}
            <div className="py-8 space-y-8">
                <div>
                    {/* User name and answer votes */}
                    <section className="flex justify-between items-center flex-wrap gap-y-2">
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

                        <div className="flex gap-x-2 md:gap-x-7 flex-wrap gap-y-2">
                            {/* Upvote */}
                            <div className="flex items-center gap-x-2">
                                {votingStatus === "upvote" ? (
                                    <AiFillLike
                                        className="text-blue-700 text-2xl cursor-pointer"
                                        onClick={voteAnswer("upvote")}
                                    />
                                ) : (
                                    <AiOutlineLike
                                        className="text-blue-400 text-2xl cursor-pointer"
                                        onClick={voteAnswer("upvote")}
                                    />
                                )}

                                <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                    {votesCount.upVotes}
                                </p>
                            </div>

                            <div className="flex items-center gap-x-2">
                                {/* Downvotes */}
                                {votingStatus === "downvote" ? (
                                    <AiFillLike
                                        className="text-blue-700 text-2xl cursor-pointer rotate-180"
                                        onClick={voteAnswer("downvote")}
                                    />
                                ) : (
                                    <AiOutlineLike
                                        className="text-blue-400 text-2xl cursor-pointer rotate-180"
                                        onClick={voteAnswer("downvote")}
                                    />
                                )}
                                <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                    {votesCount.downVotes}
                                </p>
                            </div>
                        </div>
                    </section>

                    <div className="flex items-center gap-x-1 text-sm mt-2 ml-6">
                        <AiOutlineClockCircle />
                        {/* <span className="text-xs"> 10 Votes</span> */}
                        <span className="text-xs">
                            Answered {moment(new Date(createdAt)).fromNow()}{" "}
                        </span>
                    </div>
                </div>

                {/* Question's answr */}
                <div className="text-justify space-y-4 overflow-x-auto">
                    {/* <div
                    className="unreset"
                    dangerouslySetInnerHTML={{ __html: ans }}
                ></div> */}

                    <div className="unreset">
                        <Markdown rehypePlugins={[rehypeRaw]}>{ansExplanation}</Markdown>
                    </div>

                    <div className="border-b mt-5" />
                </div>
            </div>
        </>
    );
};

export default Answer;
