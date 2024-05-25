import { Button } from "@material-tailwind/react";
import { patchRequest, showNotification } from "../../utils";
import TextEditor from "../TextEditor";
import { Loader } from "../ui";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const EditCommentForm = ({ refetchComments, hideForms, comment }) => {
    const { postID } = useParams();

    const [content, setContent] = useState("");
    const [displayLoader, setDisplayLoader] = useState(false);

    useEffect(() => {
        setContent(comment.content);
    }, [comment.content]);

    const handleEditComment = async () => {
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

        const res = await patchRequest({
            endpoint: `/comments/${comment.commentID}`,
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

                <Button size="lg" onClick={handleEditComment}>
                    Edit
                </Button>
            </div>
        </>
    );
};

export default EditCommentForm;
