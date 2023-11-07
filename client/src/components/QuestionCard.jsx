/* eslint-disable react/prop-types */
import moment from "moment";
import { useEffect, useRef } from "react";
import { AiOutlineLike } from "react-icons/ai";
import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";
import { Link } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

const QuestionCard = ({ question }) => {
    const { _id, questionTitle, votes, tags, user, createdAt, answersCount } = question;

    const countVotes = (votes) => {
        const upVotes = votes.filter((vote) => vote.votingStatus === "upvote").length;
        const downVotes = votes.filter((vote) => vote.votingStatus === "downvote").length;

        return {
            upVotes,
            downVotes,
        };
    };

    const postRef = useRef();

    useEffect(() => {
        // The intersection observer takes a callback function with paramaters as entries, the entires are the arrays of the props that it observes
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    // As the post appears in the screen, the observer will unobserve it and the api for views will be called
                    if (entry.isIntersecting) {
                        observer.unobserve(entry.target);
                    }
                });
            },
            // Threshold means that the observer will be triggered when the post is 100% visible
            { threshold: 1 }
        );

        observer.observe(postRef.current);

        // Clean up the observer when the component is unmounted
        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <div
            className="border bg-gray-100 px-2 md:px-4 py-3 space-y-7 md:space-y-5 rounded"
            id="questionCard"
            ref={postRef}
        >
            <Link to={`/questions/${_id}`}>
                <h2 className="text-lg font-semibold">{questionTitle}</h2>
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
                        <span className="text-xs"> {answersCount} answers</span>
                    </div>

                    <div className="flex items-center gap-x-1 text-sm">
                        <HiOutlineEye />
                        <span className="text-xs">2.2K views</span>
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
                            <p className="font-semibold text-sm">{user.name}</p>
                        </div>
                    </Link>

                    <div>|</div>

                    <p className="text-xs">
                        asked {moment(new Date(createdAt)).fromNow()}{" "}
                    </p>
                </div>
            </section>
        </div>
    );
};

export default QuestionCard;
