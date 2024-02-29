/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

import {
    Breadcrumbs,
    Button,
    Option,
    Select,
    Typography,
} from "@material-tailwind/react";

import moment from "moment";
import Markdown from "react-markdown";
import {
    Link,
    useLocation,
    useNavigate,
    useParams,
    useSearchParams,
} from "react-router-dom";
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
    TextEditor,
} from "../../components";

import { REACT_QUERY_KEYS } from "../../constants";

import {
    patchRequest,
    useGetAnsByQuesID,
    useGetQuestionByID,
    useHasUserSavedQuestion,
    usePostAnswer,
    useSubmitVote,
    useUserAuthContext,
    getFormattedUserImageURL,
    deleteRequest,
    hasUserVoted,
    postRequest,
    showNotification,
} from "../../utils";

import { queryClient } from "../../main";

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

    // --------------------------------------------------------------------

    /** Built-in and third party hooks */
    const { questionID, userID } = useParams();
    const navigate = useNavigate();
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

    // Geting answers of the question
    const {
        data: ansResData,
        isLoading: isAnsLoading,
        refetch: refetchAns,
    } = useGetAnsByQuesID(questionID, page, sortBy, LIMIT);

    // Posting new answer
    const { mutate: submitAnswer, isPending: isPostAnsLoading } = usePostAnswer(
        setAnswer,
        refetchAns,
        refetchQuestion
    );

    // Voting the question
    const { mutate: submitVote, isPending: isSubmitVoteLoading } = useSubmitVote(
        `/questions/${questionID}/vote`,
        refetchQuestion
    );

    const { data: hasUserSavedQuesResData, refetch: refetchHasUserSavedQ } =
        useHasUserSavedQuestion(questionID, currentUser?._id);

    // --------------------------------------------------------------------

    // UseEffect to record the views

    useEffect(() => {
        const recordViews = async () => {
            await patchRequest({
                endpoint: "/questions/views",
                data: {
                    questionID,
                    userID: currentUser?._id,
                },
            });
        };

        recordViews();
    }, [currentUser?._id, questionID]);

    /** Necessary functions  */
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
    const saveQuestion = async (action) => {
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

        let res;

        if (action === "save") {
            res = await postRequest({
                endpoint: "/saved-questions",
                data: { userID, questionID },
            });
        } else {
            res = await deleteRequest({
                endpoint: `/saved-questions/${questionID}/user/${userID}`,
            });
        }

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

    const location = useLocation();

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
        votes,
        upVotes,
        downVotes,
        createdAt,
        answerCount,
        views,
    } = question;

    const formattedViews = views.length > 1000 ? views.length / 1000 : views.length;

    const votingStatus = hasUserVoted(votes, currentUser?._id);

    const { hasUserSavedQuestion } = hasUserSavedQuesResData?.data || {};

    const BREAD_CRUMBS = {
        questions: <Link to="/">Questions</Link>,
        "saved-questions": <Link to="/saved-questions">Saved Questions</Link>,
        profile: <Link to={`/profile/${userID}`}>Profile</Link>,
    };

    return (
        <>
            {(isPostAnsLoading || isSubmitVoteLoading || displayLoader) && <Loader />}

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
                                    src={getFormattedUserImageURL(user?.userImg)}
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
                            {hasUserSavedQuestion ? (
                                <BsFillBookmarkCheckFill
                                    className="text-blue-700 text-2xl cursor-pointer"
                                    onClick={() => saveQuestion("remove")}
                                />
                            ) : (
                                <BsBookmarkCheck
                                    className="text-blue-400 text-2xl cursor-pointer"
                                    onClick={() => saveQuestion("save")}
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
                            <span className="text-xs">{formattedViews} views</span>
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
                    {((page === 1 && answers?.length === 10) || page !== 1) && (
                        <div className="flex items-center justify-between py-8">
                            <Typography
                                variant="paragraph"
                                color="blue-gray"
                                className="font-semibold"
                            >
                                Page {page}
                            </Typography>

                            <div className="flex gap-2">
                                <Button
                                    variant="outlined"
                                    type="button"
                                    size="sm"
                                    onClick={() =>
                                        page !== 1 && setPage((prevPage) => prevPage - 1)
                                    }
                                    disabled={page === 1}
                                >
                                    Previous
                                </Button>

                                <Button
                                    type="button"
                                    variant="outlined"
                                    size="sm"
                                    onClick={() =>
                                        answers?.length === 10 &&
                                        setPage((prevPage) => prevPage + 1)
                                    }
                                    disabled={answers?.length !== 10}
                                >
                                    Next
                                </Button>
                            </div>
                        </div>
                    )}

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
