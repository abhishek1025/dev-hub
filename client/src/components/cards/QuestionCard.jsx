/* eslint-disable react/prop-types */
import moment from "moment";
import { useRef, useState } from "react";
import { AiOutlineLike } from "react-icons/ai";
import { BsFillBookmarkCheckFill } from "react-icons/bs";
import { Loader } from "../../components";

import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";
import { Link, useLocation } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import {
    deleteRequest,
    getFormattedUserImageURL,
    showNotification,
    useUserAuthContext,
} from "../../utils";

const QuestionCard = ({ question, refetchSavedQuestions }) => {
    const { _id, questionTitle, upVotes, tags, user, createdAt, answerCount, views } =
        question;

    const formattedViews =
        views && (views.length > 1000 ? views.length / 1000 : views.length);

    const [displayLoader, setDisplayLoader] = useState(false);

    const { currentUser } = useUserAuthContext();

    const postRef = useRef();

    const location = useLocation();

    const removeSavedQuestions = async () => {
        setDisplayLoader(true);

        const res = await deleteRequest({
            endpoint: `/saved-questions/${_id}/user/${currentUser?._id}`,
        });

        setDisplayLoader(false);

        if (res.ok) {
            refetchSavedQuestions();
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    const pathName = location.pathname;

    return (
        <>
            {displayLoader && <Loader />}

            <div
                className="border bg-gray-100 px-2 md:px-4 py-3 space-y-7 md:space-y-5 rounded relative"
                id="questionCard"
                ref={postRef}
            >
                <div className="flex md:items-center justify-between gap-x-2">
                    {pathName.startsWith("/profile") ? (
                        <Link to={`${pathName}/question/${_id}`}>
                            <h2 className="text-lg font-bold">{questionTitle}</h2>
                        </Link>
                    ) : (
                        <Link to={`${pathName === "/" ? "questions" : pathName}/${_id}`}>
                            <h2 className="text-lg font-bold">{questionTitle}</h2>
                        </Link>
                    )}

                    {pathName.startsWith("/saved-questions") && (
                        <div className="pt-1 md:pt-0 cursor-pointer">
                            <BsFillBookmarkCheckFill
                                className="text-blue-600 text-2xl"
                                onClick={removeSavedQuestions}
                            />
                        </div>
                    )}
                </div>
                {/* Tags */}
                <section className="flex flex-wrap gap-x-4 gap-y-3">
                    {tags.map((tag) => (
                        <section
                            className="border border-gray-400 bg-white text-xs rounded py-2 px-6 inline-flex"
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
                                        src={getFormattedUserImageURL(user?.userImg)}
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
