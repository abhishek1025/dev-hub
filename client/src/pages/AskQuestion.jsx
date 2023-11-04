import TextEditor from "../components/TextEditor";
import { Input } from "@material-tailwind/react";
import { NormalButton } from "components/Buttons";
import { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { v4 as uuvid4 } from "uuid";
import useUserAuthContext from "utils/hooks/useUserAuthContext";
import Loader from "../components/Loader";
import { postRequest } from "../utils/api";
import { showNotification } from "utils/alerts";

const AskQuestion = () => {
    const { currentUser } = useUserAuthContext();

    const [tag, setTag] = useState("");
    const [error, setError] = useState(false);
    const [displayLoader, setDisplayLoader] = useState(false);

    const defaultQuestionInfo = {
        questionTitle: "",
        explanation: "",
        tags: [],
    };

    const [questionInfo, setQuestionInfo] = useState(defaultQuestionInfo);

    const minCharCounts = {
        questionTitle: 20,
        explanation: 20,
        tags: 3,
    };

    const questionInfoChangeHandler = (key, value) => {
        let oldTags = questionInfo[key];

        if (key === "tags") {
            value = [...oldTags, value];
        }

        setQuestionInfo((prevQuestionInfo) => {
            return { ...prevQuestionInfo, [key]: value };
        });
    };

    const addTags = (e) => {
        e.preventDefault();
        questionInfoChangeHandler("tags", tag);
        setTag("");
    };

    const postQuestion = async () => {
        const { questionTitle, explanation, tags } = questionInfo;

        if (
            questionTitle.split("").length < minCharCounts.questionTitle ||
            explanation.split("").length < minCharCounts.explanation ||
            tags.length < minCharCounts.tags
        ) {
            setError(true);
            return;
        }

        setDisplayLoader(true);
        setError(false);

        const res = await postRequest({
            endpoint: "/questions",
            data: {
                questionTitle,
                explanation,
                tags,
                user: currentUser?._id,
            },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });
            setQuestionInfo(defaultQuestionInfo);
            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    const deleteTag = (tagName) => () => {
        setQuestionInfo((prevQuestionInfo) => {
            return {
                ...prevQuestionInfo,
                tags: prevQuestionInfo.tags.filter((tag) => tag !== tagName),
            };
        });
    };

    return (
        <>
            {displayLoader && <Loader />}

            <div>
                <h1 className="text-center md:text-left text-3xl font-bold">
                    Ask a Question
                </h1>

                <section className="mt-8 w-[100%] space-y-8">
                    <section className="space-y-3">
                        <Input
                            label="Question title"
                            type="text"
                            onChange={(e) =>
                                questionInfoChangeHandler(
                                    "questionTitle",
                                    e.target.value
                                )
                            }
                            value={questionInfo.questionTitle}
                            required
                        />
                        <p className="text-gray-700 text-sm">
                            Be specific and imagine you’re asking a question to
                            another person.
                        </p>

                        {/* Error Message */}
                        {error &&
                            questionInfo.questionTitle.split("").length <
                                minCharCounts.questionTitle && (
                                <p className="text-red-600 text-xs">
                                    Minimum {minCharCounts.questionTitle}{" "}
                                    characters required.
                                </p>
                            )}
                    </section>

                    <section className="space-y-3">
                        <label>
                            Detailed Explanation of your problem{" "}
                            <sup className="text-red-600 text-xs">*</sup>
                        </label>

                        <TextEditor
                            onEditorChange={(explanation, editor) =>
                                questionInfoChangeHandler(
                                    "explanation",
                                    explanation
                                )
                            }
                            height={300}
                        />

                        <p className="text-gray-700 text-sm">
                            Introduce the problem and expand on what you put in
                            the title. Minimum {minCharCounts.explanation}{" "}
                            characters
                        </p>

                        {/* Error Message */}
                        {error &&
                            questionInfo.explanation.split("").length <
                                minCharCounts.explanation && (
                                <p className="text-red-600 text-xs">
                                    Minimum {minCharCounts.explanation}{" "}
                                    characters required.
                                </p>
                            )}
                    </section>

                    <form onSubmit={addTags}>
                        <section className="space-y-3">
                            <Input
                                label="Tags"
                                type="text"
                                onChange={(e) => setTag(e.target.value)}
                                value={tag}
                                required
                            />

                            <p className="text-gray-700 text-sm">
                                Add up to {minCharCounts.tags} tags to describe
                                what your question is about.
                            </p>

                            {/* Error Message */}
                            {error &&
                                questionInfo.tags.length <
                                    minCharCounts.tags && (
                                    <p className="text-red-600 text-xs">
                                        Add at least {minCharCounts.tags}
                                    </p>
                                )}
                        </section>

                        {questionInfo.tags.length !== 0 && (
                            <div className="mt-5 flex gap-x-3 gap-y-4 flex-wrap">
                                {questionInfo.tags.map((tag) => (
                                    <section
                                        className="space-x-3 border bg-white shadow-lg p-2 inline-flex items-center"
                                        key={uuvid4()}
                                    >
                                        <p>{tag}</p>

                                        <RxCross2
                                            className="cursor-pointer"
                                            onClick={deleteTag(tag)}
                                        />
                                    </section>
                                ))}
                            </div>
                        )}
                    </form>

                    <NormalButton
                        className="w-full md:w-[200px]"
                        type="button"
                        onClick={postQuestion}
                    >
                        Post Your Question
                    </NormalButton>
                </section>
            </div>
        </>
    );
};

export default AskQuestion;
