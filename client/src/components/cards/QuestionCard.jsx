/* eslint-disable react/prop-types */
import moment from "moment";
import { useRef } from "react";
import { AiOutlineLike } from "react-icons/ai";
import { BsBookmarkCheckFill, BsBookmarkPlus } from "react-icons/bs";

import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";
import { Link, useLocation } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import {
    formatImageUrl,
    useBookmark,
    useCheckBookmark,
    useUserAuthContext,
} from "../../utils";

import { FaEdit } from "react-icons/fa";

const QuestionCard = ({ question, refetchBookmarks }) => {
    const { currentUser } = useUserAuthContext();

    const { _id, questionTitle, upVotes, tags, user, createdAt, answerCount, views } =
        question;

    const { isBookmarked, setIsBookmarked, handleBookmark, removeBookmark } = useBookmark(
        {
            refetchBookmarks,
            docType: "question",
        }
    );

    const { data: bookmarkStatus } = useCheckBookmark({
        docID: _id,
        setIsBookmarked,
    });

    const formattedViews =
        views && (views.length > 1000 ? views.length / 1000 : views.length);

    const postRef = useRef();

    const location = useLocation();

    const pathName = location.pathname;

    const isLoggedIn = currentUser?._id === user._id;

    return (
        <>
            <div
                className="border bg-gray-50 px-2 md:px-4 py-3 space-y-7 md:space-y-5 rounded relative"
                id="questionCard"
                ref={postRef}
            >
                <div className="flex  justify-between gap-x-2">
                    <Link to={`questions/${_id}`}>
                        <h2 className="text-lg font-bold">{questionTitle}</h2>
                    </Link>

                    {/* {pathName.startsWith("/bookmarks") && ( */}
                    <div className="flex gap-x-2">
                        {pathName.startsWith("/profile") && isLoggedIn && (
                            <div>
                                <Link
                                    to={`/profile/${currentUser._id}/questions/edit/${_id}`}
                                >
                                    <FaEdit size={20} color="green" />
                                </Link>
                            </div>
                        )}
                        {!pathName.startsWith("/profile") && (
                            <div className="pt-1 md:pt-0 cursor-pointer">
                                {isBookmarked ? (
                                    <button
                                        className="cursor-pointer"
                                        onClick={() => {
                                            removeBookmark({ docID: _id });
                                        }}
                                    >
                                        <BsBookmarkCheckFill size={25} />
                                    </button>
                                ) : (
                                    <button
                                        className="cursor-pointer"
                                        onClick={() => {
                                            handleBookmark({ docID: _id });
                                        }}
                                    >
                                        <BsBookmarkPlus size={25} />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                    {/* )} */}
                </div>
                {/* Tags */}
                <section className="flex flex-wrap gap-x-4 gap-y-3">
                    {tags.map((tag) => (
                        <section
                            className="border border-gray-400 bg-white text-xs rounded py-1 px-2 inline-flex"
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
                            <span className="text-xs"> {upVotes} Votes</span>
                        </div>

                        <div className="flex items-center gap-x-1 text-sm">
                            <FaRegCommentDots />
                            <span className="text-xs"> {answerCount} answers</span>
                        </div>

                        <div className="flex items-center gap-x-1 text-sm">
                            <HiOutlineEye />
                            <span className="text-xs">{formattedViews} views</span>
                        </div>
                    </div>

                    {/* User Info */}
                    <div className="flex gap-x-2 items-center flex-wrap">
                        <Link to={`/profile/${user._id}`}>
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

                        <div>|</div>

                        <p className="text-xs">
                            asked {moment(new Date(createdAt)).fromNow()}{" "}
                        </p>
                    </div>
                </section>
            </div>
        </>
    );
};

export default QuestionCard;
