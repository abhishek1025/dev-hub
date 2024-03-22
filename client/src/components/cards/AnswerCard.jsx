/* eslint-disable react/prop-types */
import moment from "moment";
import { AiFillLike, AiOutlineClockCircle, AiOutlineLike } from "react-icons/ai";
import Markdown from "react-markdown";
import { Link } from "react-router-dom";
import rehypeRaw from "rehype-raw";

import {
    formatImageUrl,
    postRequest,
    showNotification,
    useUserAuthContext
} from "../../utils";

import { useState } from "react";
import { toast } from "react-toastify";

const AnswerCard = ({ answer, refetch }) => {
    const [votingStatus, setVotingStatus] = useState();

    const { _id: answerID, ansExplanation, user, upVotes, downVotes, createdAt } = answer;

    const { currentUser } = useUserAuthContext();

    const handleVoteAns = (newVotingStatus) => async () => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "You must be logged in to vote the Question.",
            });
            return;
        }

        if (currentUser._id === answer?.user?._id) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "The user cannot vote his/her own Question.",
            });

            return;
        }

        if (votingStatus === newVotingStatus) {
            toast.success("You removed the like !!!");
            setVotingStatus("");
        } else {
            toast.success(`You ${newVotingStatus} the post !!!`);
            setVotingStatus(newVotingStatus);
        }

        await postRequest({
            endpoint: `/answers/${answerID}/vote`,
            data: { votingStatus: newVotingStatus, userID: currentUser._id },
        });

        refetch();
    };

    return (
        <>
            <div className="py-8 space-y-8 overflow-auto">
                <div>
                    {/* User name and answer votes */}
                    <section className="flex justify-between items-center flex-wrap gap-y-2">
                        <Link to="">
                            <div className="flex items-center  gap-x-2">
                                <div className="w-[20px] h-[20px] border border-blue-300 rounded-full">
                                    <img
                                        src={formatImageUrl(user?.userImg)}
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
                                        onClick={handleVoteAns("upvote")}
                                    />
                                ) : (
                                    <AiOutlineLike
                                        className="text-blue-400 text-2xl cursor-pointer"
                                        onClick={handleVoteAns("upvote")}
                                    />
                                )}

                                <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                    {upVotes}
                                </p>
                            </div>

                            <div className="flex items-center gap-x-2">
                                {/* Downvotes */}
                                {votingStatus === "downvote" ? (
                                    <AiFillLike
                                        className="text-blue-700 text-2xl cursor-pointer rotate-180"
                                        onClick={handleVoteAns("downvote")}
                                    />
                                ) : (
                                    <AiOutlineLike
                                        className="text-blue-400 text-2xl cursor-pointer rotate-180"
                                        onClick={handleVoteAns("downvote")}
                                    />
                                )}
                                <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                    {downVotes}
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
                    <div className="unreset">
                        <Markdown rehypePlugins={[rehypeRaw]}>{ansExplanation}</Markdown>
                    </div>

                    <div className="border-b mt-5" />
                </div>
            </div>
        </>
    );
};

export default AnswerCard;
