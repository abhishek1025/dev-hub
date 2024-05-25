import {
    Breadcrumbs,
    Button,
    IconButton,
    Input,
    Option,
    Select,
    Textarea,
    Tooltip,
    Typography,
} from "@material-tailwind/react";
import { useQuery } from "@tanstack/react-query";
import { AvatarGenerator } from "random-avatar-generator";
import { useEffect, useState } from "react";
import { MdOutlineCloudUpload } from "react-icons/md";
import { RxAvatar, RxCross2 } from "react-icons/rx";
import { Link, useParams } from "react-router-dom";
import validator from "validator";
import { Loader } from "../../components";
import { REACT_QUERY_KEYS, allTechTackList } from "../../constants";
import { queryClient } from "../../main";
import {
    formatImageUrl,
    getRequest,
    patchRequest,
    showNotification,
    useUserAuthContext,
} from "../../utils";
import { Autocomplete, TextField } from "@mui/material";

const EditProfilePage = () => {
    const { setCurrentUser } = useUserAuthContext();
    const [dropDownValue, setDropDownValue] = useState("");
    const [inputValue, setInputValue] = useState("");

    const defaultUserProfileInfo = {
        name: "",
        email: "",
        address: "",
        bio: "",
        status: "",
        profession: "",
        yearsOfWorkingExperience: 0,
        education: "",
        skills: [],
        socialAccounts: {
            github: "",
            linkedin: "",
            twitter: "",
            portfolio: "",
        },
        userImg: "",
    };

    const { userID } = useParams();

    const generator = new AvatarGenerator();

    const {
        data: user,
        isLoading,
        refetch,
    } = useQuery({
        queryKey: [REACT_QUERY_KEYS.USER_PROFILE_KEY],
        queryFn: async () => {
            const user = await getRequest({
                endpoint: `/users/${userID}`,
            });

            return user.data;
        },
    });

    const [userInfo, setUserInfo] = useState(defaultUserProfileInfo);

    useEffect(() => {
        if (user) {
            setUserInfo({ ...user });
        }
    }, [user]);

    // State to store the image file
    const [userNewImgFile, setUserNewImgFile] = useState(null);

    // State to store the profile image url
    const [userImgForClientSide, setUserImgForClientSide] = useState("");

    // This state is to validate the social medial account links
    const [socialAccountsErrors, setSocialAccountsErrors] = useState({
        github: { error: false, message: "" },
        twitter: { error: false, message: "" },
        linkedin: { error: false, message: "" },
        portfolio: { error: false, message: "" },
    });

    const [displayLoader, setDisplayLoader] = useState("");

    if (isLoading) {
        return <Loader />;
    }

    const {
        name,
        email,
        address,
        socialAccounts,
        education,
        profession,
        yearsOfWorkingExperience,
        bio,
        skills,
        userImg,
    } = userInfo;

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

    // This func checks for error in social media accounts link
    const checkForErrorInSocialAccounts = (type, value) => {
        const notRequired = ["twitter", "portfolio"];

        if (notRequired.includes(type) && !value) {
            setSocialAccountsErrors((prevErrors) => ({
                ...prevErrors,
                [type]: { error: false, message: "" },
            }));
            return false;
        }

        if (!value.startsWith("https://")) {
            return setSocialAccountsErrors((prevErrors) => ({
                ...prevErrors,
                [type]: { error: true, message: "URL must start with https://" },
            }));
        }

        if (!validator.isURL(value)) {
            setSocialAccountsErrors((prevErrors) => ({
                ...prevErrors,
                [type]: { error: true, message: "Invalid URL" },
            }));
            return true;
        }

        setSocialAccountsErrors((prevErrors) => ({
            ...prevErrors,
            [type]: { error: false, message: "" },
        }));

        return false;
    };

    // Binds the values to the state
    const handleChange = (e) => {
        const { name, value } = e.target;

        setUserInfo((prevInfo) => {
            return { ...prevInfo, [name]: value };
        });
    };

    // Func to remove skill from an array
    const deleteSkill = (skillName) => () => {
        setUserInfo((prevInfo) => {
            const newSkills = prevInfo.skills.filter((_skill) => _skill !== skillName);
            return { ...prevInfo, skills: newSkills };
        });
    };

    // Func to add skill in array
    const addSkill = (e) => {
        e.preventDefault();

        if (!dropDownValue) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Please select a skill from dropdown",
            });
            return;
        }

        if (userInfo.skills.includes(inputValue)) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Skill already added",
            });
            return;
        }

        if (!inputValue) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Please enter a skill",
            });
            return;
        }

        setUserInfo((prevInfo) => ({
            ...prevInfo,
            skills: [...prevInfo.skills, inputValue && inputValue],
        }));

        setDropDownValue("");
        setInputValue("");
    };

    // Func to update user info
    const updateUserInfo = async (e) => {
        e.preventDefault();

        const AllSocialAccountsValid = Object.keys(socialAccounts).every(
            (socialMediaType) => socialAccountsErrors[socialMediaType].error === false
        );

        if (!AllSocialAccountsValid) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Please enter valid social media links",
            });
            return;
        }

        if (skills.length < 3) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Please enter at least 3 skills",
            });
            return;
        }

        const generalUserInfo = { name, address };

        const formData = new FormData();

        if (userNewImgFile) {
            formData.append("userImg", userNewImgFile);
        }

        const newUserImg =
            userImgForClientSide.startsWith("https://") && userImgForClientSide;

        const userProfileInfo = {
            profession,
            bio,
            education,
            skills,
            yearsOfWorkingExperience,
            socialAccounts,
            userImg: newUserImg ? newUserImg : userImg,
        };

        formData.append("userInfo", JSON.stringify(userProfileInfo));

        setDisplayLoader(true);

        const [resOfUserInfo, resOfUserProfileInfo] = await Promise.allSettled([
            patchRequest({
                endpoint: `/users/${userID}`,
                data: generalUserInfo,
            }),
            patchRequest({
                endpoint: `/users/user-profile/${userID}`,
                data: formData,
            }),
        ]);

        setDisplayLoader(false);

        if (resOfUserInfo.value.ok && resOfUserProfileInfo.value.ok) {
            if (resOfUserProfileInfo?.value?.data?.userImg) {
                setCurrentUser((prevInfo) => ({
                    ...prevInfo,
                    userImg: resOfUserProfileInfo.value.data.userImg,
                }));
            }

            showNotification({
                icon: "success",
                title: "Success !!",
                message: "User details updated successfully",
            });
            refetch();
            queryClient.invalidateQueries({
                queryKey: [REACT_QUERY_KEYS.USER_PROFILE_KEY, userID],
            });
            return;
        }

        showNotification({
            icon: "error",
            title: "Error !!",
            message: `${resOfUserInfo.value.message}. ${resOfUserProfileInfo.value.message}`,
        });
    };

    return (
        <>
            {displayLoader && <Loader />}
            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 relative">
                <form id="userProfileForm" onSubmit={updateUserInfo}>
                    {/* Breadcrumbs */}
                    <Breadcrumbs className="bg-white">
                        <Link to={`/profile/${userID}`}>User Profile</Link>
                        <span>Edit Profile</span>
                    </Breadcrumbs>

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

                    <div className="space-y-6 mt-5 lg:mt-0">
                        <div className="space-y-4">
                            <Typography variant="h6">General Information</Typography>

                            {/* General Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 lg:gap-y-0 md:gap-x-7">
                                <Input
                                    name="name"
                                    value={name}
                                    label="Name"
                                    onChange={handleChange}
                                    required
                                />
                                <Input
                                    name="email"
                                    value={email}
                                    label="Email"
                                    readOnly
                                />
                                <Input
                                    name="address"
                                    value={address}
                                    label="Address"
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Education */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 lg:gap-y-0 md:gap-x-7">
                                <Select
                                    value={education}
                                    onChange={(value) => {
                                        setUserInfo((prevInfo) => {
                                            return { ...prevInfo, education: value };
                                        });
                                    }}
                                    label="Education"
                                    required
                                >
                                    <Option value="">
                                        Select higher level of education
                                    </Option>

                                    <Option value="Secondary Education Examination (SEE)">
                                        Secondary Education Examination (SEE)
                                    </Option>

                                    <Option value="Higher Secondary Education (Grade 11-12)">
                                        Higher Secondary Education (Grade 11-12)
                                    </Option>

                                    <Option value="Bachelors Degree">
                                        Bachelors Degree
                                    </Option>

                                    <Option value="Masters Degree">Masters Degree</Option>
                                </Select>

                                <div>
                                    <Input
                                        name="github"
                                        value={socialAccounts.github}
                                        label="Github Link"
                                        error={socialAccountsErrors.github.error}
                                        onChange={(e) => {
                                            const { name, value } = e.target;
                                            checkForErrorInSocialAccounts(name, value);
                                            setUserInfo((prevInfo) => {
                                                prevInfo.socialAccounts[name] = value;
                                                return prevInfo;
                                            });
                                        }}
                                        required
                                    />
                                    {socialAccountsErrors.github.error && (
                                        <span className="text-xs text-red-500">
                                            {socialAccountsErrors.github.message}
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <Input
                                        name="linkedin"
                                        value={socialAccounts.linkedin}
                                        label="Linkedin Link"
                                        error={socialAccountsErrors.linkedin.error}
                                        onChange={(e) => {
                                            const { name, value } = e.target;
                                            checkForErrorInSocialAccounts(name, value);
                                            setUserInfo((prevInfo) => {
                                                prevInfo.socialAccounts[name] = value;
                                                return prevInfo;
                                            });
                                        }}
                                        required
                                    />

                                    {socialAccountsErrors.linkedin.error && (
                                        <span className="text-xs text-red-500">
                                            {socialAccountsErrors.linkedin.message}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 lg:gap-y-0 md:gap-x-7">
                                <div>
                                    <Input
                                        name="twitter"
                                        value={socialAccounts.twitter}
                                        error={socialAccountsErrors.twitter.error}
                                        label="Twitter Link"
                                        onChange={(e) => {
                                            const { name, value } = e.target;
                                            checkForErrorInSocialAccounts(name, value);
                                            setUserInfo((prevInfo) => {
                                                prevInfo.socialAccounts[name] = value;
                                                return prevInfo;
                                            });
                                        }}
                                    />

                                    {socialAccountsErrors.twitter.error && (
                                        <span className="text-xs text-red-500">
                                            {socialAccountsErrors.twitter.message}
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <Input
                                        name="portfolio"
                                        value={socialAccounts.portfolio}
                                        error={socialAccountsErrors.portfolio.error}
                                        label="Portfolio Link"
                                        onChange={(e) => {
                                            const { name, value } = e.target;
                                            checkForErrorInSocialAccounts(name, value);
                                            setUserInfo((prevInfo) => {
                                                prevInfo.socialAccounts[name] = value;
                                                return prevInfo;
                                            });
                                        }}
                                    />

                                    {socialAccountsErrors.portfolio.error && (
                                        <span className="text-xs text-red-500">
                                            {socialAccountsErrors.portfolio.message}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Working Status */}
                        <div className="space-y-4">
                            <Typography variant="h6">Working Status</Typography>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-5 lg:gap-y-0 md:gap-x-7">
                                <Select
                                    value={
                                        profession === "Student"
                                            ? profession
                                            : "Working Profession"
                                    }
                                    label="Working Status"
                                    onChange={(value) => {
                                        setUserInfo((prevInfo) => {
                                            return { ...prevInfo, profession: value };
                                        });
                                    }}
                                    required
                                >
                                    <Option value="Student">Student</Option>
                                    <Option value="Working Profession">
                                        Working Professional
                                    </Option>
                                </Select>

                                {profession !== "Student" && (
                                    <>
                                        <Input
                                            value={
                                                profession === "Working Profession"
                                                    ? ""
                                                    : profession
                                            }
                                            label="Profession Name"
                                            name="profession"
                                            onChange={handleChange}
                                            required
                                        />

                                        <Input
                                            type="number"
                                            min={0.1}
                                            step={0.1}
                                            value={yearsOfWorkingExperience}
                                            label="Years of working Experience"
                                            name="yearsOfWorkingExperience"
                                            onChange={handleChange}
                                            required
                                        />
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Typography variant="h6">Bio</Typography>

                            <div>
                                <Textarea
                                    label="Bio"
                                    name="bio"
                                    value={bio}
                                    required
                                    minLength={20}
                                    maxLength={150}
                                    onChange={handleChange}
                                />
                                <span className="text-xs text-gray-600">
                                    Only 150 Characters
                                </span>
                            </div>
                        </div>
                    </div>
                </form>

                {/* Skills */}
                <div className="space-y-4 mt-6">
                    <Typography variant="h6">Skills</Typography>

                    <div className="flex flex-col lg:flex-row gap-y-5 lg:gap-y-0 gap-x-10">
                        <form onSubmit={addSkill} className="w-full lg:w-[30%]">
                            {/* <Input
                                name="skills"
                                label="Press Enter to add Skill"
                                onChange={(e) => setSkill(e.target.value)}
                                value={skill}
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
                        </form>
                        <div className="flex-1 flex gap-x-3 gap-y-4 flex-wrap">
                            {skills.map((skill) => (
                                <p
                                    className="px-3 py-2 border rounded text-sm text-gray-700 border-gray-300 flex items-center gap-x-4"
                                    key={skill}
                                >
                                    {skill}

                                    <RxCross2
                                        className="cursor-pointer text-black"
                                        size="20px"
                                        onClick={deleteSkill(skill)}
                                    />
                                </p>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-10 space-x-8">
                    <Button
                        size="md"
                        className="rounded"
                        form="userProfileForm"
                        type="submit"
                        color="green"
                    >
                        Update
                    </Button>

                    <Link to={`/profile/${userID}`}>
                        <Button size="md" color="red" className="rounded">
                            Cancel
                        </Button>
                    </Link>
                </div>
            </div>
        </>
    );
};

export default EditProfilePage;
