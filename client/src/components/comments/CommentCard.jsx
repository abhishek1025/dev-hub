import Swal from "sweetalert2";
import {
    deleteRequest,
    formatImageUrl,
    showNotification,
    useUserAuthContext,
} from "../../utils";
import { useParams } from "react-router-dom";
import { FaEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { format } from "date-fns";
import { useState } from "react";
import { Loader } from "../ui";

const CommentCard = ({ comment, refetchComments, handleEditCommentDetails }) => {
    const { postID } = useParams();
    const { currentUser } = useUserAuthContext();

    const { _id, content, user, createdAt } = comment;
    const { _id: userID, name, userImg } = user;

    const [displayLoader, setDisplayLoader] = useState(false);

    const handleDeleteComment = () => {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                setDisplayLoader(true);

                const res = await deleteRequest({
                    endpoint: `/comments/${_id}`,
                });

                setDisplayLoader(false);

                if (res.ok) {
                    showNotification({
                        title: "Deleted",
                        message: "Comment deleted successfully",
                        icon: "success",
                    });
                    refetchComments();
                    return;
                }

                showNotification({
                    title: "Error",
                    message: res.message,
                    icon: "error",
                });
            }
        });
    };

    return (
        <>
            {displayLoader && <Loader />}
            <div className="border border-gray-400 rounded p-4">
                {currentUser?._id === userID && (
                    <div className="flex justify-end">
                        <button
                            onClick={() =>
                                handleEditCommentDetails({
                                    commentID: _id,
                                    content,
                                })
                            }
                            className="cursor-pointer"
                        >
                            <FaEdit size={25} color="green" />
                        </button>

                        <button onClick={handleDeleteComment} className="cursor-pointer">
                            <MdDeleteForever size={25} color="red" />
                        </button>
                    </div>
                )}

                <div className="flex justify-between">
                    <div className="flex items-center gap-x-3">
                        {/* Image */}
                        <img
                            src={formatImageUrl(userImg)}
                            alt=""
                            className="w-16 h-16 rounded-full"
                        />

                        {/* Name and Post Date */}
                        <div>
                            <p className="text-lg font-semibold">{name}</p>

                            <p className="text-sm text-gray-600">
                                Posted at{" "}
                                {format(new Date(createdAt), "MMMM dd, yyyy HH:mm:ss aa")}
                            </p>
                        </div>
                    </div>
                </div>

                <div
                    className="unreset mt-4"
                    dangerouslySetInnerHTML={{ __html: content }}
                />
            </div>
        </>
    );
};

export default CommentCard;
