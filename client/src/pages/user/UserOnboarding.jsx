/* eslint-disable react/prop-types */
import { Input, Option, Select, Typography } from "@material-tailwind/react";
import { Autocomplete } from "@mui/material";
import TextField from "@mui/material/TextField";
import { AvatarGenerator } from "random-avatar-generator";
import { useState } from "react";
import { FaExclamationCircle } from "react-icons/fa";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";
import { useNavigate } from "react-router-dom";
import { v4 as uuvid4 } from "uuid";
import validator from "validator";
import UserAvatar from "../../assets/images/User-avatar.png";
import ConversationImage from "../../assets/images/onboarding-page-img.svg";
import { ButtonWithHoverEffect, Loader } from "../../components";
import { allTechTackList } from "../../constants";
import { postRequest, showNotification, useUserAuthContext } from "../../utils";

const UserOnboarding = () => {
    const { currentUser, setCurrentUser } = useUserAuthContext();

    const [step, setStep] = useState(1);
    const totalStep = 6;

    // State to store the image file
    const [userImg, setUserImg] = useState(null);

    const defaultUserOnboardingInfo = {
        bio: "",
        status: "",
        profession: "",
        yearsOfWorkingExperience: 0,
        education: "",
        userImgForClientSide: UserAvatar,
        skills: [],
        socialAccounts: {},
        firstLogIn: false,
    };

    const [socialAccountsErrors, setSocialAccountsErrors] = useState({
        github: { error: false, message: "" },
        twitter: { error: false, message: "" },
        linkedin: { error: false, message: "" },
        portfolio: { error: false, message: "" },
    });

    const [userOnboardingInfo, setOnboardingInfo] = useState(defaultUserOnboardingInfo);

    const updateUserOnboardingInfo = (key, value) => {
        if (key === "userImg") {
            setUserImg(value);
            return;
        }

        setOnboardingInfo((prevInfo) => ({ ...prevInfo, [key]: value }));
    };
    const stepComponentMapping = {
        1: (
            <Step1
                bio={userOnboardingInfo.bio}
                updateUserOnboardingInfo={updateUserOnboardingInfo}
            />
        ),
        2: (
            <Step2
                status={userOnboardingInfo.status}
                profession={userOnboardingInfo.profession}
                yearsOfWorkingExperience={userOnboardingInfo.yearsOfWorkingExperience}
                updateUserOnboardingInfo={updateUserOnboardingInfo}
            />
        ),
        3: (
            <Step3
                education={userOnboardingInfo.education}
                updateUserOnboardingInfo={updateUserOnboardingInfo}
            />
        ),
        4: (
            <Step4
                userImgForClientSide={userOnboardingInfo.userImgForClientSide}
                updateUserOnboardingInfo={updateUserOnboardingInfo}
            />
        ),
        5: (
            <Step5
                socialAccounts={userOnboardingInfo.socialAccounts}
                updateUserOnboardingInfo={updateUserOnboardingInfo}
                errors={socialAccountsErrors}
            />
        ),
        6: (
            <Step6
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
                userImg={userImg}
                userOnboardingInfo={userOnboardingInfo}
                updateUserOnboardingInfo={updateUserOnboardingInfo}
            />
        ),
    };

    const prevStep = () => {
        setStep((prevStep) => {
            if (prevStep === 1) return 1;
            return prevStep - 1;
        });
    };

    const nextStep = () => {
        const errorMessage = validateUserOnboardingDetails();

        if (errorMessage) {
            showNotification({ icon: "error", title: "Error", message: errorMessage });
            return;
        }

        setStep((prevStep) => {
            if (prevStep === totalStep) return totalStep;
            return prevStep + 1;
        });
    };

    const validateUserOnboardingDetails = () => {
        const {
            bio,
            status,
            yearsOfWorkingExperience,
            education,
            socialAccounts,
            profession,
        } = userOnboardingInfo;

        if (bio.split(" ").length < 8 && step === 1) {
            return "Write minimum 10 words for bio";
        }

        if (!status && step === 2) {
            return "Please provide status";
        }

        if (
            status === "Working Professional" &&
            yearsOfWorkingExperience <= 0 &&
            !profession &&
            step === 2
        ) {
            return "Please provide valid years of working experience and profession name";
        }

        if (!education && step === 3) {
            return "Please provide education";
        }

        const _socialAccounts = Object.keys(socialAccounts);

        if (step === 4 && !userImg) {
            return "Please provide a profile picture";
        }

        if ((!socialAccounts?.linkedin || !socialAccounts?.github) && step === 5) {
            return "Please provide the linkedin and github social accounts link";
        }

        if (step === 5) {
            const hasError = _socialAccounts.some((type) => {
                return checkForErrorInSocialAccounts(type);
            });

            if (hasError) {
                return "Invalid URLs, Please check it";
            }
        }
    };

    const checkForErrorInSocialAccounts = (type) => {
        const { socialAccounts } = userOnboardingInfo;

        type = type.toLowerCase();
        const socialAccount = socialAccounts[type]?.toLowerCase();

        if (socialAccount && !socialAccount.startsWith("https://")) {
            setSocialAccountsErrors((prevErrors) => ({
                ...prevErrors,
                [type]: { error: true, message: "URL must start with https://" },
            }));
            return true;
        }

        if (socialAccount && !validator.isURL(socialAccount)) {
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

    return (
        <div className="xl:h-screen grid grid-cols-1 xl:grid-cols-[40%_60%]">
            {/* Left side */}
            <div className="px-3 md:px-10 py-14 xl:shadow-2xl">
                <p className="text-4xl">
                    Dev
                    <span className="font-bold text-blue-500">Hub</span>
                </p>

                {/* User Name */}
                <div className="mt-10 md:my-10 xl:my-20 space-y-2">
                    <h1 className="text-4xl font-bold">Hey, {currentUser?.name}</h1>

                    <p className="text-gray-500 text-xl">
                        Help us personalize your experience by telling us a bit about
                        yourself
                    </p>
                </div>

                <div className="hidden xl:block">
                    <img src={ConversationImage} alt="Onboarding" />
                </div>

                <div className="mt-10 text-center">
                    <Typography variant="h5">** Terms and Condition **</Typography>

                    <p className="text-gray-700">
                        By posting on our platform, you agree that all content becomes
                        permanent and cannot be deleted. Ensure your posts adhere to our
                        guidelines and are suitable for permanent sharing.
                    </p>
                </div>
            </div>

            {/* Right side */}
            <div className="px-3 pb-4 md:px-16">
                {/* Prev next Btns */}
                <div className="flex justify-between xl:mt-44">
                    <button
                        className={`flex items-center gap-x-2 ${
                            step === 1 ? "text-gray-400 cursor-not-allowed" : ""
                        }`}
                        onClick={prevStep}
                    >
                        <MdKeyboardDoubleArrowRight className="text-xl rotate-180" />
                        <span className="font-bold">Prev</span>
                    </button>

                    <button
                        className={`flex items-center gap-x-2 ${
                            step === totalStep ? "text-gray-400 cursor-not-allowed" : ""
                        }`}
                        onClick={nextStep}
                    >
                        <span className="font-bold">Next</span>
                        <MdKeyboardDoubleArrowRight className="text-xl" />
                    </button>
                </div>

                {/* Onboarding details */}
                <div className="my-10 xl:my-20">
                    <p className="text-gray-600 text-sm">
                        Step {step} out of {totalStep}
                    </p>
                    {stepComponentMapping[step]}
                </div>
            </div>
        </div>
    );
};

export default UserOnboarding;

const Step1 = ({ bio, updateUserOnboardingInfo }) => {
    return (
        <div className="my-4">
            <h1 className="text-3xl">Tell us about your self</h1>

            <div className="flex gap-x-5 my-8">
                <textarea
                    className="border border-black w-full h-[200px] p-4 text-md"
                    placeholder="Write in few sentences that describes you the best..."
                    value={bio}
                    onChange={(e) => updateUserOnboardingInfo("bio", e.target.value)}
                    minLength={20}
                    maxLength={150}
                ></textarea>
            </div>
        </div>
    );
};

const Step2 = ({
    status,
    profession,
    yearsOfWorkingExperience,
    updateUserOnboardingInfo,
}) => {
    return (
        <div className="my-4">
            <h1 className="text-3xl">I am a</h1>

            <div className="flex gap-x-5 my-8">
                <button
                    className={`border ${
                        status === "Student" ? "border-blue-600" : "border-black"
                    } bg-white  px-5 py-2 hover:shadow-xl `}
                    onClick={() => {
                        updateUserOnboardingInfo("status", "Student");
                        updateUserOnboardingInfo("profession", "Student");
                        updateUserOnboardingInfo("yearsOfWorkingExperience", 0);
                    }}
                >
                    Student
                </button>

                <button
                    className={`border ${
                        status === "Working Professional"
                            ? "border-blue-600"
                            : "border-black"
                    } bg-white  px-5 py-2 hover:shadow-xl `}
                    onClick={() => {
                        updateUserOnboardingInfo("status", "Working Professional");
                        updateUserOnboardingInfo("profession", "");
                    }}
                >
                    Working Professional
                </button>
            </div>

            {status === "Working Professional" && (
                <>
                    <div className="my-8 w-[300px] ">
                        <Input
                            type="number"
                            className="px-3 py-2"
                            variant=""
                            value={yearsOfWorkingExperience}
                            label="Years of experience"
                            onChange={(e) =>
                                updateUserOnboardingInfo(
                                    "yearsOfWorkingExperience",
                                    e.target.value
                                )
                            }
                        />
                    </div>

                    <div className="my-8 w-[300px]">
                        <Input
                            type="text"
                            className=" px-3 py-2"
                            value={profession}
                            label="Profession"
                            onChange={(e) =>
                                updateUserOnboardingInfo("profession", e.target.value)
                            }
                        />
                    </div>
                </>
            )}
        </div>
    );
};

const Step3 = ({ education, updateUserOnboardingInfo }) => {
    return (
        <div className="my-4">
            <h1 className="text-3xl">Select higher level of education</h1>

            <div className="flex gap-x-5 my-8">
                <Select
                    className=" py-2 px-3"
                    value={education}
                    onChange={(value) => {
                        updateUserOnboardingInfo("education", value);
                    }}
                    label="Education"
                >
                    <Option value="">Select higher level of education</Option>

                    <Option value="Secondary Education Examination (SEE)">
                        Secondary Education Examination (SEE)
                    </Option>

                    <Option value="Higher Secondary Education (Grade 11-12)">
                        Higher Secondary Education (Grade 11-12)
                    </Option>

                    <Option value="Bachelors Degree">Bachelors Degree</Option>

                    <Option value="Masters Degree">Masters Degree</Option>
                </Select>
            </div>
        </div>
    );
};

const Step4 = ({ userImgForClientSide, updateUserOnboardingInfo }) => {
    const generator = new AvatarGenerator();

    const uploadFile = (e) => {
        const file = e.target.files[0];
        if (file) {
            updateUserOnboardingInfo("userImg", file);
            updateUserOnboardingInfo("userImgForClientSide", URL.createObjectURL(file));
            e.target.value = "";
        }
    };

    return (
        <div className="my-4">
            <h1 className="text-3xl">Select profile picture</h1>

            <div className="my-8">
                <div className="h-[200px] w-[200px] border">
                    <img src={userImgForClientSide} alt="" className="w-full h-full" />
                </div>

                <input
                    type="file"
                    id="imageInput"
                    className="hidden"
                    accept="image/*"
                    onChange={uploadFile}
                />

                <div className="space-x-8 mt-8">
                    <button
                        onClick={() => {
                            document.getElementById("imageInput").click();
                        }}
                        className="border border-black px-2 py-1 rounded"
                    >
                        Choose Image...
                    </button>

                    <button
                        onClick={() => {
                            const randomImg = generator.generateRandomAvatar();
                            updateUserOnboardingInfo("userImg", randomImg);
                            updateUserOnboardingInfo("userImgForClientSide", randomImg);
                        }}
                        className="border border-black px-2 py-1 rounded"
                    >
                        Generate Random Avatar
                    </button>
                </div>
            </div>
        </div>
    );
};

const Step5 = ({ errors, socialAccounts, updateUserOnboardingInfo }) => {
    const handleChange = (e) => {
        const { name, value } = e.target;

        updateUserOnboardingInfo("socialAccounts", {
            ...socialAccounts,
            [name]: value,
        });
    };

    return (
        <div className="my-4">
            <h1 className="text-3xl">Add Social Accounts</h1>

            <div className="space-y-4 mt-8">
                <div>
                    <TextField
                        error={errors.github.error}
                        label="Github"
                        size="small"
                        fullWidth
                        name="github"
                        onChange={handleChange}
                        helperText={errors.github.error ? errors.github.message : ""}
                        value={socialAccounts.github}
                    />
                </div>

                <div>
                    <TextField
                        error={errors.linkedin.error}
                        label="LinkedIn"
                        size="small"
                        fullWidth
                        name="linkedin"
                        onChange={handleChange}
                        helperText={errors.linkedin.error ? errors.linkedin.message : ""}
                        value={socialAccounts.linkedin}
                    />
                </div>

                <div>
                    <TextField
                        error={errors.twitter.error}
                        label="Twitter"
                        size="small"
                        fullWidth
                        name="twitter"
                        onChange={handleChange}
                        helperText={errors.twitter.error ? errors.twitter.message : ""}
                        value={socialAccounts.twitter}
                    />
                </div>

                <div>
                    <TextField
                        error={errors.portfolio.error}
                        label="Portfolio"
                        size="small"
                        fullWidth
                        name="portfolio"
                        onChange={handleChange}
                        helperText={
                            errors.portfolio.error ? errors.portfolio.message : ""
                        }
                        value={socialAccounts.portfolio}
                    />
                </div>
            </div>
        </div>
    );
};

const Step6 = ({
    currentUser,
    setCurrentUser,
    userImg,
    userOnboardingInfo,
    updateUserOnboardingInfo,
}) => {
    const { skills } = userOnboardingInfo;

    const [dropDownValue, setDropDownValue] = useState("");
    const [inputValue, setInputValue] = useState("");

    const [displayLoader, setDisplayLoader] = useState(false);
    const navigate = useNavigate();

    const addSkill = (e) => {
        e.preventDefault();

        if (!inputValue) {
            showNotification({
                title: "Error!!",
                message: "Please enter a skill",
                icon: "error",
            });
            return;
        }

        if (!dropDownValue || !allTechTackList.includes(inputValue)) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Please select a skill from dropdown",
            });
            return;
        }

        if (skills.includes(inputValue)) {
            showNotification({
                icon: "error",
                title: "Error",
                message: "Skill already exists",
            });
            return;
        }

        updateUserOnboardingInfo("skills", [...skills, inputValue && inputValue]);

        setDropDownValue("");
        setInputValue("");
    };

    const deleteSkill = (skillName) => () => {
        const newSkills = skills.filter((el) => el !== skillName);
        updateUserOnboardingInfo("skills", newSkills);
    };

    const updateUserInfo = async () => {
        if (skills.length < 3) {
            showNotification({
                title: "Error!!",
                message: "Add at least 3 skills",
                icon: "error",
            });
            return;
        }

        setDisplayLoader(true);

        const formData = new FormData();

        formData.append("userImg", userImg);
        formData.append("userInfo", JSON.stringify(userOnboardingInfo));

        const res = await postRequest({
            endpoint: `/users/user-profile/${currentUser?._id}`,
            data: formData,
        });

        setDisplayLoader(false);

        if (res.ok) {
            setCurrentUser(res.data);

            showNotification({
                title: "Success!!",
                message: res.message,
                icon: "success",
            });

            navigate("/", { replace: true });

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
            {displayLoader && <Loader />}
            <div className="my-4">
                <h1 className="text-3xl">List down your technical skills</h1>

                <div className="my-8">
                    <form onSubmit={addSkill} className=" w-full ">
                        {/* <input
                            className="border border-black w-full p-2 text-md"
                            placeholder="Press enter to add multiple skills...."
                          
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
                                <TextField {...params} label="Skill" />
                            )}
                        />
                        <div className="flex gap-x-3 mt-3 items-center text-gray-800">
                            <FaExclamationCircle size={17} />
                            <span className="text-sm"> Press Enter to add tags</span>
                        </div>
                    </form>
                </div>

                {skills.length !== 0 && (
                    <div className="mt-5 flex gap-x-3 gap-y-4 flex-wrap">
                        {skills.map((skill) => (
                            <section
                                className="space-x-3 border bg-white shadow-lg p-2 inline-flex items-center"
                                key={uuvid4()}
                            >
                                <p>{skill}</p>

                                <RxCross2
                                    className="cursor-pointer"
                                    onClick={deleteSkill(skill)}
                                />
                            </section>
                        ))}
                    </div>
                )}

                <ButtonWithHoverEffect
                    className="mt-10"
                    onClick={updateUserInfo}
                    type="button"
                >
                    Submit
                </ButtonWithHoverEffect>
            </div>
        </>
    );
};
