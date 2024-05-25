import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getRequest } from "../../utils/api";
import { Button, Typography } from "@material-tailwind/react";
import CommentCard from "./CommentCard";
import { v4 as uuid } from "uuid";
import PostCommentForm from "./PostCommentForm";
import { showNotification, useUserAuthContext } from "../../utils";
import EditCommentForm from "./EditCommentForm";
import { ThreeDotsLoaderForTabs } from "../ui";

const CommentList = () => {
    const [postComment, setPostComment] = useState(false);
    const [editComment, setEditComment] = useState(false);
    const { postID } = useParams();
    const { currentUser } = useUserAuthContext();

    const [editCommentDetails, setEditCommentDetails] = useState({
        commentId: null,
        content: "",
    });

    const {
        data: comments,
        isLoading,
        refetch: refetchComments,
    } = useQuery({
        queryKey: ["Comments"],
        queryFn: async () => {
            const res = await getRequest({
                endpoint: `/comments/post/${postID}`,
            });

            return res.data || [];
        },
    });

    const handleEditCommentDetails = ({ commentID, content }) => {
        setEditCommentDetails({
            commentID,
            content,
        });
        setEditComment(true);
        setPostComment(false);
    };

    const hideForms = () => {
        setPostComment(false);
        setEditComment(false);
    };

    return (
        <div>
            {/* Comments */}
            <div className="my-8">
                <div className="flex justify-between items-center mt-4">
                    <Typography variant="h3">Comments</Typography>

                    <div>
                        {postComment || editComment ? (
                            <Button
                                onClick={() => {
                                    setPostComment(false);
                                    setEditComment(false);
                                }}
                                color="red"
                            >
                                Cancel
                            </Button>
                        ) : (
                            <Button
                                onClick={() => {
                                    if (!currentUser) {
                                        showNotification({
                                            title: "Error",
                                            message:
                                                "Please login to perform this action",
                                            icon: "error",
                                        });

                                        return;
                                    }

                                    setPostComment(true);
                                }}
                            >
                                Add
                            </Button>
                        )}
                    </div>
                </div>

                {postComment && (
                    <PostCommentForm
                        hideForms={hideForms}
                        refetchComments={refetchComments}
                    />
                )}

                {editComment && (
                    <EditCommentForm
                        hideForms={hideForms}
                        refetchComments={refetchComments}
                        comment={editCommentDetails}
                    />
                )}
            </div>

            {isLoading && <ThreeDotsLoaderForTabs />}

            {!postComment && comments?.length === 0 && <Typography variant="h5" className="text-center mb-8">Be the first one to comment on this post!!!</Typography>}

            <div className="space-y-7">
                {!editComment &&
                    comments &&
                    comments.map((comment) => {
                        return (
                            <CommentCard
                                handleEditCommentDetails={handleEditCommentDetails}
                                key={uuid()}
                                comment={comment}
                                refetchComments={refetchComments}
                            />
                        );
                    })}
            </div>
        </div>
    );
};

export default CommentList;
