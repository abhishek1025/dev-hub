import { Breadcrumbs, Button } from "@material-tailwind/react";
import { useState } from "react";
import { MdOutlinePhotoSizeSelectActual } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";
import { Oval } from "react-loader-spinner";
import { Link, useParams } from "react-router-dom";
import { TextEditor } from "../../components";
import { postRequest, showNotification, useUserAuthContext } from "../../utils";

const PostForm = () => {
    const { postID } = useParams();
    const { currentUser } = useUserAuthContext();
    const [coverImgURL, setCoverImgURL] = useState();
    const [coverImgFile, setCoverImgFile] = useState();
    const [title, setTitle] = useState();
    const [content, setContent] = useState("");
    const [displayLoader, setDisplayLoader] = useState(false);
    const [displayPreview, setDisplayPreview] = useState(false);

    const handleFileChange = (e) => {
        const imgFile = e.target.files[0];

        if (imgFile) {
            setCoverImgFile(imgFile);
            setCoverImgURL(URL.createObjectURL(imgFile));
            e.target.value = "";
        }
    };

    const addNewPost = async () => {
        if (!title || !content || !coverImgFile) {
            showNotification({
                message: "Title, Cover image and Content are required",
                title: "Error",
                icon: "error",
            });

            return;
        }

        const formData = new FormData();

        formData.append(
            "postDetails",
            JSON.stringify({ title, content, mentorID: currentUser?._id })
        );
        formData.append("coverImg", coverImgFile);

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/posts",
            data: formData,
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                message: "Post added successfully",
                title: "Success",
                icon: "success",
            });

            setTitle("");
            setContent("");
            setCoverImgURL();
            setCoverImgFile();

            return;
        }

        showNotification({
            message: res.message,
            title: "Error",
            icon: "error",
        });
    };

    return (
        <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
            {postID ? (
                <Breadcrumbs className="bg-white mb-4">
                    <Link to={`/profile/${currentUser?._id}`}> Profile</Link>
                    <Link to={`/profile/${currentUser?._id}?tab=Events`}>Events</Link>
                    <span>Edit</span>
                </Breadcrumbs>
            ) : (
                <Breadcrumbs className="bg-white mb-4">
                    <Link to="/posts">Posts</Link>
                    <span>New</span>
                </Breadcrumbs>
            )}

            <div className="w-full lg:w-[80%] m-auto">
                <div>
                    <button
                        className="flex items-center gap-x-3"
                        onClick={() => {
                            document.querySelector("#coverImgInputEl").click();
                        }}
                    >
                        <MdOutlinePhotoSizeSelectActual />
                        <p> Add Cover</p>
                    </button>

                    <input
                        type="file"
                        accept="image/*"
                        hidden
                        id="coverImgInputEl"
                        onChange={handleFileChange}
                    />
                </div>

                {/* CoverImg Display */}
                <textarea
                    className="my-5 text-3xl font-bold w-full  outline-none placeholder:text-black resize-none"
                    placeholder="Enter title......"
                    value={title}
                    onChange={(e) => {
                        setTitle(e.target.value);
                        e.target.style.height = "0";
                        e.target.style.height = `${e.target.scrollHeight}px`;
                    }}
                />

                {coverImgURL && (
                    <div className="relative">
                        <button
                            className="bg-white absolute right-2 top-2 py-2 px-3 rounded bg-opacity-80"
                            onClick={() => {
                                setCoverImgURL();
                            }}
                        >
                            <RxCross2 size={20} />
                        </button>

                        <img
                            src={coverImgURL}
                            alt=""
                            className="w-full h-[400px] object-cover rounded-lg mb-8"
                        />
                    </div>
                )}

                {content && (
                    <>
                        {displayPreview && (
                            <div className="my-8 unreset">
                                <div dangerouslySetInnerHTML={{ __html: content }}></div>
                            </div>
                        )}

                        <div>
                            {displayLoader ? (
                                <Button className="mb-8 flex items-center gap-x-4 bg-gray-800">
                                    <Oval
                                        visible={true}
                                        height="20"
                                        width="20"
                                        color="white"
                                        ariaLabel="oval-loading"
                                        strokeWidth="5"
                                        secondaryColor="white"
                                    />
                                    <p>Posting</p>
                                </Button>
                            ) : (
                                <div className="space-x-2 mb-8">
                                    <Button onClick={addNewPost} size="sm">
                                        <p>Post</p>
                                    </Button>

                                    <Button
                                        variant="outlined"
                                        size="sm"
                                        onClick={() =>
                                            setDisplayPreview((_prevValue) => !_prevValue)
                                        }
                                    >
                                        <p>{displayPreview ? "Hide" : "Show"} Preview</p>
                                    </Button>
                                </div>
                            )}
                        </div>
                    </>
                )}

                <div className="mb-5">
                    <TextEditor value={content} setValue={setContent} />
                </div>
            </div>
        </div>
    );
};

export default PostForm;
