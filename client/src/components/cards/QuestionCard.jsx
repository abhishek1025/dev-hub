/* eslint-disable react/prop-types */
import { useUserAuthContext } from "@utils/hooks";
import { Loader } from "@components";
import moment from "moment";
import { useEffect, useRef, useState } from "react";
import { AiOutlineLike } from "react-icons/ai";
import { BsFillBookmarkCheckFill } from "react-icons/bs";

import { FaRegCommentDots } from "react-icons/fa";
import { HiOutlineEye } from "react-icons/hi";
import { Link, useLocation } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import { showNotification, deleteRequest, patchRequest } from "@utils";

const QuestionCard = ({ question, refetchSavedQuestions }) => {
    const { _id, questionTitle, upVotes, tags, user, createdAt, answersCount, views } =
        question;

    console.log(user);

    const formattedViews =
        views && (views.length > 1000 ? views.length / 1000 : views.length);

    const [displayLoader, setDisplayLoader] = useState(false);

    const { currentUser } = useUserAuthContext();

    const postRef = useRef();

    const location = useLocation();

    useEffect(() => {
        const recordViews = async () => {
            await patchRequest({
                endpoint: "/questions/views",
                data: {
                    questionID: _id,
                    userID: currentUser?._id,
                },
            });
        };

        if (location.pathname === "/") {
            // The intersection observer takes a callback function with paramaters as entries, the entires are the arrays of the props that it observes
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        // As the post appears in the screen, the observer will unobserve it and the api for views will be called
                        if (entry.isIntersecting) {
                            recordViews();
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
        }
    }, [_id, currentUser, location.pathname]);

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

    const isThisSavedQuestionsPage = location.pathname === "/saved-questions";

    return (
        <>
            {displayLoader && <Loader />}
            <div
                className="border bg-gray-100 px-2 md:px-4 py-3 space-y-7 md:space-y-5 rounded relative"
                id="questionCard"
                ref={postRef}
            >
                <div className="flex md:items-center justify-between gap-x-2">
                    {isThisSavedQuestionsPage ? (
                        <Link to={`/saved-questions/${_id}`}>
                            <h2 className="text-lg font-bold">{questionTitle}</h2>
                        </Link>
                    ) : (
                        <Link to={`/questions/${_id}`}>
                            <h2 className="text-lg font-bold">{questionTitle}</h2>
                        </Link>
                    )}

                    {isThisSavedQuestionsPage && (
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
                            <span className="text-xs"> {answersCount} answers</span>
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
        </>
    );
};

export default QuestionCard;
