import { Breadcrumbs, Input } from "@material-tailwind/react";

import { useEffect, useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { v4 as uuvid4 } from "uuid";

import { Autocomplete, TextField } from "@mui/material";
import { Loader, NormalButton, PageTitle, TextEditor } from "../../components";
import { allTechTackList } from "../../constants";
import {
    getRequest,
    patchRequest,
    showNotification,
    usePostQuestion,
    useUserAuthContext,
} from "../../utils";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";

const EditQuestionForm = () => {
    const { currentUser } = useUserAuthContext();
    const { questionID } = useParams();

    const { data: question, isLoading } = useQuery({
        queryKey: ["question", questionID],
        queryFn: async () => {
            const res = await getRequest({
                endpoint: `/questions/${questionID}`,
            });

            return res.data || null;
        },
    });

    const [questionTitle, setQuestionTitle] = useState("");
    const [explanation, setExplanation] = useState("");
    const [tags, setTags] = useState([]);
    const [dropDownValue, setDropDownValue] = useState("");
    const [inputValue, setInputValue] = useState("");

    const [error, setError] = useState(false);

    const navigate = useNavigate();

    const [displayLoader, setDisplayLoader] = useState(false);

    useEffect(() => {
        if (question && currentUser?._id !== question?.user?._id) {
            showNotification({
                message: "You are not authorized to edit this question",
                icon: "error",
            });

            navigate("/");
        }
    }, [question, currentUser]);

    useEffect(() => {
        if (question) {
            setQuestionTitle(question?.questionTitle);
            setExplanation(question?.explanation);
            setTags(question?.tags);
        }

        if (question && currentUser?._id !== question?.user?._id) {
            showNotification({
                message: "You are not authorized to edit this question",
                icon: "error",
            });

            navigate("/");
        }
    }, [question]);

    const minCharCounts = {
        questionTitle: 20,
        explanation: 20,
        tags: 3,
    };

    const addTags = (e) => {
        e.preventDefault();
        setTags((prevTag) => [...prevTag, inputValue && inputValue]);
        setDropDownValue("");
        setInputValue("");
    };

    const handleUpdateQuestion = async () => {
        if (
            questionTitle.split("").length < minCharCounts.questionTitle ||
            explanation.split("").length < minCharCounts.explanation ||
            tags.length < minCharCounts.tags
        ) {
            setError(true);
            return;
        }

        setError(false);

        const res = await patchRequest({
            endpoint: `/questions/${questionID}`,
            data: {
                questionTitle,
                explanation,
                tags,
            },
        });

        if (res.ok) {
            showNotification({
                message: "Question updated successfully",
                icon: "success",
            });

            navigate(`/profile/${currentUser?._id}`);

            return;
        }

        showNotification({
            message: res.message,
            icon: "error",
        });
    };

    const deleteTag = (tagName) => () => {
        setTags((prevTags) => prevTags.filter((tag) => tag !== tagName));
    };

    return (
        <>
            {(isLoading || displayLoader) && <Loader />}

            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
                <Breadcrumbs className="bg-white px-0 mb-3">
                    <Link to={`/profile/${currentUser?._id}`}>Profile</Link>
                    <Link to={`/profile/${currentUser?._id}`}>Questions</Link>
                    <span>Edit Question</span>
                </Breadcrumbs>

                <PageTitle
                    title="Edit Question"
                    className="text-center md:text-left text-xl"
                />

                <section className="mt-8 w-[100%] space-y-8">
                    <section className="space-y-3">
                        <Input
                            label="Question title"
                            type="text"
                            onChange={(e) => setQuestionTitle(e.target.value)}
                            value={questionTitle}
                            required
                        />
                        <p className="text-gray-700 text-sm">
                            Be specific and imagine you’re asking a question to another
                            person.
                        </p>

                        {/* Error Message */}
                        {error &&
                            questionTitle.split("").length <
                                minCharCounts.questionTitle && (
                                <p className="text-red-600 text-xs">
                                    Minimum {minCharCounts.questionTitle} characters
                                    required.
                                </p>
                            )}
                    </section>

                    <form onSubmit={addTags}>
                        <section className="space-y-3">
                            <Autocomplete
                                value={dropDownValue}
                                onChange={(event, newValue) => {
                                    setDropDownValue(newValue);
                                }}
                                inputValue={inputValue}
                                onInputChange={(event, newInputValue) => {
                                    setInputValue(newInputValue);
                                }}
                                disablePortal
                                id="combo-box-demo"
                                options={allTechTackList}
                                renderInput={(params) => (
                                    <TextField {...params} label="Tags" />
                                )}
                                size="small"
                            />

                            <p className="text-gray-700 text-sm">
                                Add up to {minCharCounts.tags} tags to describe what your
                                question is about.
                            </p>

                            {/* Error Message */}
                            {error && tags.length < minCharCounts.tags && (
                                <p className="text-red-600 text-xs">
                                    Add at least {minCharCounts.tags}
                                </p>
                            )}
                        </section>

                        {tags.length !== 0 && (
                            <div className="mt-5 flex gap-x-3 gap-y-4 flex-wrap">
                                {tags.map((tag) => (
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

                    <section className="space-y-3">
                        <label>
                            Detailed Explanation of your problem{" "}
                            <sup className="text-red-600 text-xs">*</sup>
                        </label>

                        <TextEditor
                            value={explanation}
                            setValue={setExplanation}
                            height={400}
                            initialValue={explanation}
                        />

                        <p className="text-gray-700 text-sm">
                            Introduce the problem and expand on what you put in the title.
                            Minimum {minCharCounts.explanation} characters
                        </p>

                        {/* Error Message */}
                        {error &&
                            explanation.split("").length < minCharCounts.explanation && (
                                <p className="text-red-600 text-xs">
                                    Minimum {minCharCounts.explanation} characters
                                    required.
                                </p>
                            )}
                    </section>

                    <NormalButton
                        className="w-full md:w-[200px]"
                        type="button"
                        onClick={handleUpdateQuestion}
                    >
                        Update Question
                    </NormalButton>
                </section>
            </div>
        </>
    );
};

export default EditQuestionForm;
