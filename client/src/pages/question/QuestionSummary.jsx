/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

import { Breadcrumbs, Option, Select } from "@material-tailwind/react";

import moment from "moment";
import Markdown from "react-markdown";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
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
    PaginationButton,
    TextEditor,
} from "../../components";

import { REACT_QUERY_KEYS } from "../../constants";

import {
    formatImageUrl,
    showNotification,
    useCheckVotingStatus,
    useGetAnsByQuesID,
    useGetQuestionByID,
    useHasUserSavedQuestion,
    useUserAuthContext,
} from "../../utils";

import { queryClient } from "../../main";
import { questionServices } from "../../services";
import { formatViews } from "../../utils/index";
import { toast } from "react-toastify";

const QuestionSummary = () => {
    /*** Constant */
    // Number of answers fetching at once
    const LIMIT = 10;
    const screenWidth = window.screen.width;
    const questionSummarySecWidth =
        screenWidth < 768 ? `${screenWidth * 0.92}px` : "100%";

    const QUERY_PARAMS_VALUE = {
        highestVotes: "-upVotes",
        lowestVotes: "upVotes",
        mostRecent: "-createdAt",
        oldest: "createdAt",
    };

    // --------------------------------------------------------------------

    /*** States */
    const [answer, setAnswer] = useState("");
    const [page, setPage] = useState(1);
    const [displayLoader, setDisplayLoader] = useState(false);
    const viewRecordedRef = useRef(false);
    const [votingStatus, setVotingStatus] = useState("");

    // --------------------------------------------------------------------

    /** Built-in and third party hooks */
    const location = useLocation();
    const { questionID, userID } = useParams();
    const topRef = useRef();
    const [searchParams, setSearchParams] = useSearchParams();
    const sortBy =
        QUERY_PARAMS_VALUE[searchParams.get("sortBy")] || QUERY_PARAMS_VALUE.highestVotes;

    useEffect(() => {
        if (searchParams.get("page")) {
            searchParams.set("page", page);
        } else if (page !== 1) {
            searchParams.append("page", page);
        }

        setSearchParams(searchParams);

        if (topRef.current) {
            topRef.current.scrollIntoView();
        }
    }, [page]);

    // --------------------------------------------------------------------

    /** Custom hooks */
    const { currentUser } = useUserAuthContext();

    // Getting question data
    const {
        data: quesResData,
        isLoading: isQuestionLoading,
        refetch: refetchQuestion,
    } = useGetQuestionByID(questionID);

    // Getting answers of the question
    const {
        data: ansResData,
        isLoading: isAnsLoading,
        refetch: refetchAns,
    } = useGetAnsByQuesID(questionID, page, sortBy, LIMIT);

    const { data: hasUserSavedQuesResData, refetch: refetchHasUserSavedQ } =
        useHasUserSavedQuestion(questionID, currentUser?._id);

    const { data: existingVotingStatus } = useCheckVotingStatus({
        endpoint: `/questions/${questionID}/check-vote/${currentUser?._id}`,
        enabled: !!currentUser,
    });

    // --------------------------------------------------------------------

    // UseEffect to record the views
    useEffect(() => {
        // Function to record views
        const recordView = () => {
            if (
                !location.pathname.startsWith("/profile") &&
                currentUser?._id &&
                questionID &&
                !viewRecordedRef.current
            ) {
                questionServices.recordViews({ userID: currentUser._id, questionID });
                // Mark as recorded to prevent duplicate records
                viewRecordedRef.current = true;
            }
        };

        // Call recordView
        recordView();
    }, [currentUser, location.pathname, questionID]);

    // UseEffect to check the voting status of user
    useEffect(() => {
        if (existingVotingStatus) {
            setVotingStatus(existingVotingStatus?.votingStatus);
        }
    }, [existingVotingStatus]);

    /** Necessary functions  */
    // Func to post an answer
    const handlePostAnswer = async () => {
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

        const userID = currentUser?._id;

        const res = await questionServices.postAnswer({ answer, userID, questionID });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });
            refetchAns();
            refetchQuestion();
            setAnswer("");
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    // Func to vote the question
    const handleVoteQuestion = (newVotingStatus, questionAuthorUserID) => async () => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "You must be logged in to vote the Question.",
            });
            return;
        }

        if (currentUser._id === questionAuthorUserID) {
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

        await questionServices.voteQuestion({
            userID: currentUser._id,
            votingStatus: newVotingStatus,
            questionID,
        });

        refetchQuestion();
    };

    // Func to filter answers
    const sortAnswers = async (value) => {
        if (searchParams.get("sortBy")) {
            searchParams.set("sortBy", value);
        } else {
            searchParams.append("sortBy", value);
        }

        setPage(1);
        setSearchParams(searchParams);
    };

    // Func to save question in user's collection
    const handleSaveQuestion = async (action) => {
        if (!currentUser) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "You must be logged in to bookmark the question.",
            });
            return;
        }

        setDisplayLoader(true);

        const userID = currentUser?._id;

        const res = await questionServices.saveQuestion({ action, questionID, userID });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });

            queryClient.invalidateQueries({
                queryKey: [REACT_QUERY_KEYS.GET_SAVED_QUESTIONS_KEY, currentUser?._id, 1],
                refetchActive: true,
                refetchInactive: true,
            });

            refetchHasUserSavedQ();
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    // --------------------------------------------------------------------

    /*** Loader */
    if (isQuestionLoading || isAnsLoading) {
        return <DescSkeletonLoader />;
    }

    // --------------------------------------------------------------------

    /*** Destructing the data from API response */
    const question = quesResData.data;
    // const answers = ansResData.pages[page - 1]?.data;
    const answers = ansResData?.data || [];

    const {
        questionTitle,
        explanation,
        user,
        upVotes,
        downVotes,
        createdAt,
        answerCount,
        views,
    } = question;

    const { hasUserSavedQuestion } = hasUserSavedQuesResData?.data || {};

    const BREAD_CRUMBS = {
        questions: <Link to="/">Questions</Link>,
        "saved-questions": <Link to="/saved-questions">Saved Questions</Link>,
        profile: <Link to={`/profile/${userID}`}>Profile</Link>,
    };

    return (
        <>
            {displayLoader && <Loader />}

            <div
                className="bg-white p-5 rounded space-y-7"
                style={{
                    width: questionSummarySecWidth,
                }}
                ref={topRef}
            >
                {/* Breadcrumbs */}
                <Breadcrumbs className="bg-white">
                    {BREAD_CRUMBS[location.pathname.split("/")[1]]}
                    <span>Question Details</span>
                </Breadcrumbs>

                {/* Header */}
                <section className="flex flex-col md:flex-row justify-between items-start gap-y-5 md:items-center flex-wrap">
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

                    <div className="flex gap-x-7">
                        {/* Upvote */}
                        <div className="flex items-center gap-x-2">
                            {votingStatus === "upvote" ? (
                                <AiFillLike
                                    className="text-blue-700 text-2xl cursor-pointer"
                                    onClick={handleVoteQuestion("upvote", user._id)}
                                />
                            ) : (
                                <AiOutlineLike
                                    className="text-blue-400 text-2xl cursor-pointer"
                                    onClick={handleVoteQuestion("upvote", user._id)}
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
                                    onClick={handleVoteQuestion("downvote", user._id)}
                                />
                            ) : (
                                <AiOutlineLike
                                    className="text-blue-400 text-2xl cursor-pointer rotate-180"
                                    onClick={handleVoteQuestion("downvote", user._id)}
                                />
                            )}
                            <p className="text-xs px-2 py-1 rounded bg-blue-100">
                                {downVotes}
                            </p>
                        </div>

                        {/* Bookmarks */}
                        <div>
                            {hasUserSavedQuestion ? (
                                <BsFillBookmarkCheckFill
                                    className="text-blue-700 text-2xl cursor-pointer"
                                    onClick={() => handleSaveQuestion("remove")}
                                />
                            ) : (
                                <BsBookmarkCheck
                                    className="text-blue-400 text-2xl cursor-pointer"
                                    onClick={() => handleSaveQuestion("save")}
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
                            <span className="text-xs">{answerCount} answers</span>
                        </div>

                        <div className="flex items-center gap-x-1 text-sm">
                            <HiOutlineEye />
                            <span className="text-xs">{formatViews(views)} views</span>
                        </div>
                    </div>

                    {/* Question Explanation */}
                    <div className="unreset overflow-scroll">
                        <div className="border-t mb-5" />

                        <Markdown rehypePlugins={[rehypeRaw]}>{explanation}</Markdown>

                        <div className="border-b mt-5" />
                    </div>

                    <div className="flex items-center justify-between py-8 flex-wrap gap-y-4">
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
                    <div>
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
                    <PaginationButton
                        length={answers?.length}
                        limit={LIMIT}
                        page={page}
                        setPage={setPage}
                    />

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
                                onClick={handlePostAnswer}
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
