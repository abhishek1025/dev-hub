/* eslint-disable react/prop-types */
import moment from "moment";
import { AiFillLike, AiOutlineClockCircle, AiOutlineLike } from "react-icons/ai";
import Markdown from "react-markdown";
import { Link } from "react-router-dom";
import rehypeRaw from "rehype-raw";

import { showNotification, hasUserVoted } from "@utils/";
import { useSubmitVote, useUserAuthContext } from "@utils/hooks";

import { Loader } from "@components";
import { getFormattedUserImageURL } from "@utils";

const AnswerCard = ({ answer, refetch }) => {
    const {
        _id: answerID,
        ansExplanation,
        user,
        upVotes,
        downVotes,
        votes,
        createdAt,
    } = answer;

    const { currentUser } = useUserAuthContext();

    const votingStatus = hasUserVoted(votes, currentUser?._id);

    const { mutate: submitVote, isPending } = useSubmitVote(
        `/answers/${answerID}/vote`,
        refetch
    );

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

        await submitVote({
            userID: currentUser._id,
            votingStatus: newVotingStatus,
        });
    };

    return (
        <>
            {isPending && <Loader />}
            <div className="py-8 space-y-8 overflow-auto">
                <div>
                    {/* User name and answer votes */}
                    <section className="flex justify-between items-center flex-wrap gap-y-2">
                        <Link to="">
                            <div className="flex items-center  gap-x-2">
                                <div className="w-[20px] h-[20px] border border-blue-300 rounded-full">
                                    <img
                                        src={getFormattedUserImageURL(user?.userImg)}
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
                                    {upVotes}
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

export default AnswerCard;
