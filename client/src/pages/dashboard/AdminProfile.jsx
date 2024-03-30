import { Button, IconButton, Input, Tooltip } from "@material-tailwind/react";
import { AvatarGenerator } from "random-avatar-generator";
import React, { useEffect, useState } from "react";
import { MdOutlineCloudUpload } from "react-icons/md";
import { RxAvatar } from "react-icons/rx";
import { Loader, PageTitle } from "../../components";
import { formatImageUrl, showNotification, useUserAuthContext } from "../../utils";
import { patchRequest } from "../../utils/api";

const AdminProfile = () => {
    const generator = new AvatarGenerator();

    const defaultUserInfo = { name: "", email: "", address: "" };
    const { currentUser, setCurrentUser } = useUserAuthContext();

    const [user, setUser] = useState(defaultUserInfo);
    const [loader, setLoader] = useState(false);

    // State to store the image file
    const [userNewImgFile, setUserNewImgFile] = useState(null);

    // State to store the profile image url
    const [userImgForClientSide, setUserImgForClientSide] = useState("");

    const { name, address, email, userImg = "" } = user;

    useEffect(() => {
        if (currentUser) {
            setUser(currentUser);
        }
    }, [currentUser]);

    const generateAvatar = () => () => {
        const randomImg = generator.generateRandomAvatar();
        setUserImgForClientSide(randomImg);
    };

    // This func takes the file and generates url to display in client side and store the file in a state
    const uploadFile = (e) => {
        const file = e.target.files[0];

        if (file) {
            setUserNewImgFile(file);
            setUserImgForClientSide(URL.createObjectURL(file));
            e.target.value = "";
        }
    };

    const handleChange = (e) => {
        setUser({ ...user, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newUserImg = userImgForClientSide.startsWith("https://")
            ? userImgForClientSide
            : currentUser.userImg;

        const newUserInfo = {
            name,
            address,
            userImg: newUserImg,
        };

        const formData = new FormData();

        if (userNewImgFile) {
            formData.append("userImg", userNewImgFile);
        }

        formData.append("userInfo", JSON.stringify(newUserInfo));

        setLoader(true);

        // Update the user profile
        const res = await patchRequest({
            endpoint: `/users/admin/${currentUser._id}`,
            data: formData,
        });

        setLoader(false);

        if (res.ok) {
            showNotification({
                title: "Success!!",
                message: "Profile updated successfully",
                icon: "success",
            });
            setUserNewImgFile(null);

            if (newUserImg) {
                setCurrentUser({ ...currentUser, ...res.data });
            }

            return;
        }

        showNotification({
            title: "Error!!",
            message: res.message,
            icon: "error",
        });
    };

    return (
        <>
            {loader && <Loader />}

            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3">
                <PageTitle title="User Profile" />

                <form onSubmit={handleSubmit}>
                    <div className="flex gap-x-20 mt-8">
                        <div className="w-[300px] space-y-4">
                            <Input
                                value={name}
                                name="name"
                                label="name"
                                onChange={handleChange}
                                required
                            />
                            <Input value={email} name="email" label="email" readOnly />
                            <Input
                                value={address}
                                name="address"
                                label="address"
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* User Image */}
                        <div className="flex justify-center items-center gap-x-5">
                            <img
                                src={
                                    userImgForClientSide
                                        ? userImgForClientSide
                                        : formatImageUrl(userImg)
                                }
                                alt="User Profile"
                                className="h-36 w-36 object-cover rounded-full"
                            />

                            {/* Buttons to upload images */}
                            <div className="space-y-3 flex flex-col">
                                <input
                                    type="file"
                                    id="imageInput"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={uploadFile}
                                />

                                {/* Upload Image button */}
                                <Tooltip content="Upload Image">
                                    <IconButton
                                        size="sm"
                                        color="blue"
                                        className="cursor-pointer"
                                        onClick={() => {
                                            document.getElementById("imageInput").click();
                                        }}
                                    >
                                        <MdOutlineCloudUpload size="20px" />
                                    </IconButton>
                                </Tooltip>

                                {/* Generate Avatar Button */}
                                <Tooltip content="Generate Avatar">
                                    <IconButton
                                        size="sm"
                                        color="blue"
                                        className="cursor-pointer"
                                        onClick={generateAvatar()}
                                    >
                                        <RxAvatar size="20px" />
                                    </IconButton>
                                </Tooltip>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8">
                        <Button size="sm" color="green" type="submit">
                            Update
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
};

export default AdminProfile;
