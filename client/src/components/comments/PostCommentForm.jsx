import { Button } from "@material-tailwind/react";
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { patchRequest, postRequest, showNotification } from "../../utils";
import TextEditor from "../TextEditor";
import { Loader } from "../ui";

const PostCommentForm = ({ refetchComments, hideForms }) => {
    const { postID } = useParams();

    const [content, setContent] = useState("");
    const [displayLoader, setDisplayLoader] = useState(false);

    const handlePostComment = async () => {
        if (!content) {
            showNotification({
                title: "Error",
                message: "Please enter a comment",
                icon: "error",
            });

            return;
        }

        if (content.length < 20) {
            showNotification({
                title: "Error",
                message: "Comment should be atleast 20 characters long",
                icon: "error",
            });

            return;
        }

        setDisplayLoader(true);

        let res = await postRequest({
            endpoint: "/comments",
            data: {
                content,
                postID,
            },
        });

        setDisplayLoader(false);

        if (res.ok) {
            hideForms();

            showNotification({
                title: "Success",
                message: res.message,
                icon: "success",
            });

            setContent("");

            refetchComments();

            return;
        }

        showNotification({
            title: "Error",
            message: res.message,
            icon: "error",
        });
    };

    return (
        <>
            {displayLoader && <Loader />}

            <div className="space-y-5">
                <TextEditor value={content} setValue={setContent} height={300} />

                <Button size="lg" onClick={handlePostComment}>
                    Submit
                </Button>
            </div>
        </>
    );
};

export default PostCommentForm;
