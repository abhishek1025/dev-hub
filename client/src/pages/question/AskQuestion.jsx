import { Input } from "@material-tailwind/react";

import { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { v4 as uuvid4 } from "uuid";

import { Loader, NormalButton, PageTitle, TextEditor } from "../../components";
import { showNotification, usePostQuestion, useUserAuthContext } from "../../utils";
import { Autocomplete, TextField } from "@mui/material";
import { allTechTackList } from "../../constants";

const AskQuestion = () => {
    const { currentUser } = useUserAuthContext();

    const [questionTitle, setQuestionTitle] = useState("");
    const [explanation, setExplanation] = useState("");
    const [tags, setTags] = useState([]);
    const [dropDownValue, setDropDownValue] = useState("");
    const [inputValue, setInputValue] = useState("");

    const [error, setError] = useState(false);

    const resetForm = () => {
        setQuestionTitle("");
        setTags([]);
        setExplanation("");
    };

    const { mutate, isPending } = usePostQuestion(resetForm);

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

    const postQuestion = async () => {
        if (!currentUser) {
            showNotification({
                icon: "warning",
                title: "Warning",
                message: "Please sign in to post a question",
            });
            return;
        }

        if (
            questionTitle.split("").length < minCharCounts.questionTitle ||
            explanation.split("").length < minCharCounts.explanation ||
            tags.length < minCharCounts.tags
        ) {
            setError(true);
            return;
        }

        setError(false);

        mutate({
            questionTitle,
            explanation,
            tags,
            user: currentUser?._id,
        });
    };

    const deleteTag = (tagName) => () => {
        setTags((prevTags) => prevTags.filter((tag) => tag !== tagName));
    };

    return (
        <>
            {isPending && <Loader />}

            <div>
                <PageTitle title="Ask a Question" className="text-center md:text-left" />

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

                    <section className="space-y-3">
                        <label>
                            Detailed Explanation of your problem{" "}
                            <sup className="text-red-600 text-xs">*</sup>
                        </label>

                        <TextEditor
                            value={explanation}
                            setValue={setExplanation}
                            height={300}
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

                    <form onSubmit={addTags}>
                        <section className="space-y-3">
                            {/* <Input
                                label="Tags"
                                type="text"
                                onChange={(e) => setTag(e.target.value)}
                                value={tag}
                                required
                            /> */}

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
