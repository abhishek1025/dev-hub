import { Breadcrumbs } from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { AiFillLike, AiOutlineLike } from "react-icons/ai";
import { BsBookmarkCheckFill, BsBookmarkPlus } from "react-icons/bs";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { PostDetailsLoader } from "../../components";
import { postServices } from "../../services";
import { votePost } from "../../services/voteServices";
import { formatImageUrl, useCheckVotingStatus, useUserAuthContext } from "../../utils";

const PostDetails = () => {
    const { postID } = useParams();
    const [savedPost, setSavedPost] = useState(false);
    const [votingStatus, setVotingStatus] = useState("");
    const { currentUser } = useUserAuthContext();
    const viewRecordedRef = useRef(false);

    const {
        data: post,
        isLoading,
        refetch: refetchPostDetails,
        isSuccess,
    } = useQuery({
        queryKey: ["Post"],
        queryFn: postServices.getPostByID(postID),
    });

    const { data: existingVotingStatus } = useCheckVotingStatus({
        endpoint: `/posts/${postID}/check-vote/${currentUser?._id}`,
    });

    useEffect(() => {
        if (existingVotingStatus) {
            setVotingStatus(existingVotingStatus?.votingStatus);
        }
    }, [existingVotingStatus]);

    useEffect(() => {
        // Function to record views
        const recordView = () => {
            if (currentUser?._id && postID && !viewRecordedRef.current) {
                postServices.recordPostViews({ userID: currentUser._id, postID });
                // Mark as recorded to prevent duplicate records
                viewRecordedRef.current = true;
            }
        };

        // Call recordView
        recordView();
    }, [currentUser, postID]);

    const handleBookmarkPost = () => {
        toast.success(`You ${savedPost ? "removed" : "saved"} the post !!!`);
        setSavedPost(!savedPost);
    };

    const handleVotingPost = (_votingStatus) => async () => {
        if (post?.mentor?._id === currentUser?._id) {
            toast.error("You cannot upvote or downvote own post");
            return;
        }

        if (votingStatus === _votingStatus) {
            toast.success("You removed the like !!!");
            setVotingStatus("");
        } else {
            toast.success(`You ${_votingStatus} the post !!!`);
            setVotingStatus(_votingStatus);
        }

        if (currentUser) {
            await votePost({
                postID,
                userID: currentUser?._id,
                votingStatus: _votingStatus,
            });

            refetchPostDetails();
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
            {/* Breadcrumbs */}
            <Breadcrumbs className="bg-white">
                <Link to="/posts">Posts</Link>
                <span>Post Details</span>
            </Breadcrumbs>

            {isLoading && <PostDetailsLoader />}

            {isSuccess && (
                <div className="w-full lg:w-[75%] m-auto">
                    <div className="space-y-5">
                        <h2 className="text-3xl font-bold mt-5">{post?.title}</h2>

                        <div className="flex items-center gap-x-3">
                            {/* Image */}
                            <img
                                src={`${formatImageUrl(post?.mentor?.userImg)}`}
                                alt=""
                                className="w-16 h-16 rounded-full"
                            />

                            {/* Name and Post Date */}
                            <div>
                                <p className="text-lg font-semibold">
                                    {post?.mentor?.name}
                                </p>

                                <p className="text-sm text-gray-600">
                                    Posted at{" "}
                                    {format(
                                        new Date(post?.createdAt),
                                        "MMMM dd, yyyy hh:mm:ss a"
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-t flex justify-between items-center py-3 mt-5">
                        <div className="flex gap-x-5 items-center">
                            {/* Upvote */}
                            <div className="flex items-center gap-x-1">
                                {votingStatus === "upvote" ? (
                                    <AiFillLike
                                        className="text-black cursor-pointer"
                                        size={25}
                                        onClick={handleVotingPost("upvote")}
                                    />
                                ) : (
                                    <AiOutlineLike
                                        className="text-black cursor-pointer"
                                        size={25}
                                        onClick={handleVotingPost("upvote")}
                                    />
                                )}
                                <p className="text-xs px-2 py-1 rounded bg-gray-300">
                                    {post?.upVotes}
                                </p>
                            </div>

                            {/* Downvote */}
                            <div className="flex items-center gap-x-1">
                                {votingStatus === "downvote" ? (
                                    <AiFillLike
                                        className="text-black cursor-pointer rotate-180"
                                        size={25}
                                        onClick={handleVotingPost("downvote")}
                                    />
                                ) : (
                                    <AiOutlineLike
                                        className="text-black cursor-pointer rotate-180"
                                        size={25}
                                        onClick={handleVotingPost("downvote")}
                                    />
                                )}
                                <p className="text-xs px-2 py-1 rounded bg-gray-300">
                                    {post?.downVotes}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-center">
                            <button
                                className="cursor-pointer"
                                onClick={handleBookmarkPost}
                            >
                                {savedPost ? (
                                    <BsBookmarkCheckFill size={25} />
                                ) : (
                                    <BsBookmarkPlus size={25} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Cover Img */}
                    <div>
                        <img
                            src={formatImageUrl(post?.coverImg)}
                            className="object-cover h-[350px] w-full my-16"
                        />
                    </div>

                    <div
                        className="unreset"
                        dangerouslySetInnerHTML={{ __html: post?.content }}
                    />
                </div>
            )}
        </div>
    );
};

export default PostDetails;
