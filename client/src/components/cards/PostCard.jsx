import React, { useState } from "react";
import { BsBookmarkCheckFill, BsBookmarkPlus } from "react-icons/bs";
import { formatViews, formatImageUrl } from "../../utils";
import { format } from "date-fns";
import { Link } from "react-router-dom";

const PostCard = ({ post }) => {
    const { _id, title, coverImg, content, mentor, createdAt, upVotes, views } = post;

    console.log(post);

    const [savedPost, setSavedPost] = useState(false);

    const handleBookmarkPost = () => {
        setSavedPost(!savedPost);
    };

    return (
        <div className="border rounded-md py-4 px-5 space-y-5">
            <div className="flex items-center gap-x-3">
                {/* Image */}
                <Link to={`/profile/${mentor?._id}`}>
                    <img
                        src={`${formatImageUrl(mentor?.userImg)}`}
                        alt=""
                        className="w-16 h-16 rounded-full"
                    />
                </Link>

                {/* Name and Post Date */}
                <div>
                    <p className="text-lg font-semibold">
                        <Link to={`/profile/${mentor?._id}`}>{mentor?.name}</Link>
                    </p>
                    <p className="text-sm text-gray-600">
                        {format(new Date(createdAt), "MMM dd, yyyy")}
                    </p>
                </div>
            </div>
            <div className="flex flex-col md:flex-row gap-x-4 justify-between">
                <div className="space-y-2 md:w-[60%] lg:w-[70%]">
                    {/* title */}

                    <h2 className="line-clamp-2 md:line-clamp-none text-lg font-bold">
                        <Link to={_id}>{title}</Link>
                    </h2>

                    {/* Explanation */}
                    <div>
                        <Link to={_id}>
                            <div
                                className="hidden md:line-clamp-2 lg:line-clamp-3 unreset post-card"
                                dangerouslySetInnerHTML={{ __html: content }}
                            />
                        </Link>
                    </div>
                </div>

                {/* Cover Image */}
                <div className="mt-4 md:mt-0">
                    <img
                        src={`${formatImageUrl(coverImg)}`}
                        className="h-[170px] w-[250px] object-cover"
                    />
                </div>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center">
                <p>
                    <span className="text-sm">{upVotes} likes </span>
                    <span className="text-gray-600 font-bold mx-2">·</span>
                    <span className="text-sm">{formatViews(views)} reads</span>
                </p>

                <p>
                    <button className="cursor-pointer" onClick={handleBookmarkPost}>
                        {savedPost ? (
                            <BsBookmarkCheckFill size={25} />
                        ) : (
                            <BsBookmarkPlus size={25} />
                        )}
                    </button>
                </p>
            </div>
        </div>
    );
};

export default PostCard;
