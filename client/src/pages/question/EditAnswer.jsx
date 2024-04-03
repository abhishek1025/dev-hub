import { Breadcrumbs, Button, Typography } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import { AiOutlineClockCircle } from "react-icons/ai";
import Markdown from "react-markdown";
import { Link, useNavigate, useParams } from "react-router-dom";
import rehypeRaw from "rehype-raw";
import { Loader, TextEditor } from "../../components";
import {
    getRequest,
    patchRequest,
    showNotification,
    useUserAuthContext,
} from "../../utils";

const EditAnswer = () => {
    const { currentUser } = useUserAuthContext();
    const { answerID } = useParams();
    const [ansExplanation, setAnsExplanation] = useState();
    const [displayLoader, setDisplayLoader] = useState(false);
    const navigate = useNavigate();

    const { data: answer, isLoading } = useQuery({
        queryKey: ["edit-answer", answerID],
        queryFn: async ({ queryKey }) => {
            const res = await getRequest({
                endpoint: `/answers/${queryKey[1]}`,
            });

            return res?.data || null;
        },
    });

    useEffect(() => {
        if (answer && currentUser?._id !== answer?.user) {
            showNotification({
                message: "You are not authorized to edit this answer",
                icon: "error",
            });

            navigate("/");
        }
    }, [answer, currentUser]);

    useEffect(() => {
        if (answer && answer.ansExplanation) {
            setAnsExplanation(answer.ansExplanation);
        }
    }, [answer]);

    // Func to post an answer
    const handleUpdateAnswer = async () => {
        if (!ansExplanation || ansExplanation.split("").length < 50) {
            showNotification({
                icon: "error",
                title: "error!",
                message: "Minimum 50 characters is required",
            });
            return;
        }

        setDisplayLoader(true);

        const res = await patchRequest({
            endpoint: `/answers/${answerID}`,
            data: {
                ansExplanation,
            },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });

            navigate(`/profile/${currentUser._id}?tab=Answers`);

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
            <div>
                <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
                    <Breadcrumbs className="bg-white p-0 mb-5">
                        <Link to={`/profile/${currentUser?._id}`}>Profile</Link>
                        <Link to={`/profile/${currentUser?._id}?tab=Answers`}>
                            Answers
                        </Link>
                        <span>Edit</span>
                    </Breadcrumbs>

                    <div className="space-y-3">
                        {/* Question title */}
                        <h1 className="font-semibold text-2xl">
                            {answer?.question?.questionTitle}
                        </h1>
                        {/* Question Statistics */}
                        <div className="flex flex-wrap gap-y-3 items-center gap-x-7">
                            <div className="flex items-center gap-x-1 text-sm">
                                <AiOutlineClockCircle />
                                {/* <span className="text-xs"> 10 Votes</span> */}
                                <span className="text-xs">
                                    asked on{" "}
                                    {format(
                                        new Date(answer?.question?.createdAt),
                                        "MMMM dd, yyyy"
                                    )}{" "}
                                </span>
                            </div>
                        </div>

                        {/* Question Explanation */}
                        <div className="unreset overflow-scroll">
                            <div className="border-t mb-5" />

                            <Markdown rehypePlugins={[rehypeRaw]}>
                                {answer?.question?.explanation}
                            </Markdown>
                        </div>
                    </div>

                    <Typography variant="h5" className="underline my-5">
                        Your Answer
                    </Typography>

                    <TextEditor
                        height={500}
                        setValue={setAnsExplanation}
                        value={ansExplanation}
                        initialValue={ansExplanation}
                        key={ansExplanation}
                    />

                    <div className="mt-5">
                        <Button type="button" color="blue" onClick={handleUpdateAnswer}>
                            Edit answer
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EditAnswer;
