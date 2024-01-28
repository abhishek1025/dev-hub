/* eslint-disable react/prop-types */
import UserAvatar from "@assets/images/User-avatar.png";
import ConversationImage from "@assets/images/onboarding-page-img.svg";
import { ButtonWithHoverEffect, Loader } from "@components";
import { patchRequest, showNotification } from "@utils";
import { useUserAuthContext } from "@utils/hooks";
import { AvatarGenerator } from "random-avatar-generator";
import { useState } from "react";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { RxCross2 } from "react-icons/rx";
import { useNavigate } from "react-router-dom";

import { v4 as uuvid4 } from "uuid";

const UserOnboarding = () => {
    const { currentUser } = useUserAuthContext();

    const [step, setStep] = useState(1);
    const [userImg, setUserImg] = useState(null);

    const defaultUserOnboardingInfo = {
        summary: "",
        status: "",
        yearsOfWorkingExperience: 0,
        education: "",
        userImgForClientSide: UserAvatar,
        skills: [],
        firstLogIn: false,
    };

    const [userOnboardingInfo, setOnboardingInfo] = useState(defaultUserOnboardingInfo);

    const updateUserOnboardingInfo = (key, value) => {
        if (key === "userImg") {
            setUserImg(value);
            return;
        }

        setOnboardingInfo((prevInfo) => ({ ...prevInfo, [key]: value }));
    };

    const showStep = () => {
        switch (step) {
            case 1:
                return (
                    <Step1
                        summary={userOnboardingInfo.summary}
                        updateUserOnboardingInfo={updateUserOnboardingInfo}
                    />
                );
            case 2:
                return (
                    <Step2
                        status={userOnboardingInfo.status}
                        yearsOfWorkingExperience={
                            userOnboardingInfo.yearsOfWorkingExperience
                        }
                        updateUserOnboardingInfo={updateUserOnboardingInfo}
                    />
                );
            case 3:
                return (
                    <Step3
                        education={userOnboardingInfo.education}
                        updateUserOnboardingInfo={updateUserOnboardingInfo}
                    />
                );
            case 4:
                return (
                    <Step4
                        userImgForClientSide={userOnboardingInfo.userImgForClientSide}
                        updateUserOnboardingInfo={updateUserOnboardingInfo}
                    />
                );
            case 5:
                return (
                    <Step5
                        currentUser={currentUser}
                        userImg={userImg}
                        userOnboardingInfo={userOnboardingInfo}
                        updateUserOnboardingInfo={updateUserOnboardingInfo}
                    />
                );
            default:
                return (
                    <Step1
                        summary={userOnboardingInfo.summary}
                        updateUserOnboardingInfo={updateUserOnboardingInfo}
                    />
                );
        }
    };

    const prevStep = () => {
        setStep((prevStep) => {
            if (prevStep === 1) return 1;
            return prevStep - 1;
        });
    };

    const nextStep = () => {
        setStep((prevStep) => {
            if (prevStep === 5) return 5;
            return prevStep + 1;
        });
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
                            step === 5 ? "text-gray-400 cursor-not-allowed" : ""
                        }`}
                        onClick={nextStep}
                    >
                        <span className="font-bold">Next</span>
                        <MdKeyboardDoubleArrowRight className="text-xl" />
                    </button>
                </div>

                {/* Onboarding details */}
                <div className="my-10 xl:my-20">
                    <p className="text-gray-600 text-sm">Step {step} out of 5</p>
                    {showStep()}
                </div>
            </div>
        </div>
    );
};

export default UserOnboarding;

const Step1 = ({ summary, updateUserOnboardingInfo }) => {
    return (
        <div className="my-4">
            <h1 className="text-3xl">Tell us about your self</h1>

            <div className="flex gap-x-5 my-8">
                <textarea
                    className="border border-black w-full h-[200px] p-4 text-md"
                    placeholder="Write in few sentences that describes you the best..."
                    value={summary}
                    onChange={(e) => updateUserOnboardingInfo("summary", e.target.value)}
                ></textarea>
            </div>
        </div>
    );
};

const Step2 = ({ status, yearsOfWorkingExperience, updateUserOnboardingInfo }) => {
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
                    onClick={() =>
                        updateUserOnboardingInfo("status", "Working Professional")
                    }
                >
                    Working Professional
                </button>
            </div>

            {status === "Working Professional" && (
                <>
                    <h1 className="text-3xl">Years of experience</h1>
                    <div className="my-8">
                        <input
                            type="number"
                            className="border border-black w-[200px] px-3 py-2"
                            value={yearsOfWorkingExperience}
                            onChange={(e) =>
                                updateUserOnboardingInfo(
                                    "yearsOfWorkingExperience",
                                    e.target.value
                                )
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
                <select
                    className="border border-black py-2 px-3"
                    value={education}
                    onChange={(e) => {
                        updateUserOnboardingInfo("education", e.target.value);
                    }}
                >
                    <option value="">Select higher level of education</option>

                    <option value="Secondary Education Examination (SEE)">
                        Secondary Education Examination (SEE)
                    </option>

                    <option value="Higher Secondary Education (Grade 11-12)">
                        Higher Secondary Education (Grade 11-12)
                    </option>

                    <option value="Bachelors Degree">Bachelors Degree</option>

                    <option value="Masters Degree">Masters Degree</option>
                </select>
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

const Step5 = ({ currentUser, userImg, userOnboardingInfo, updateUserOnboardingInfo }) => {
    const { skills } = userOnboardingInfo;
    const [skill, setSkill] = useState("");
    const [displayLoader, setDisplayLoader] = useState(false);
    const navigate = useNavigate();

    const addSkill = (e) => {
        e.preventDefault();

        updateUserOnboardingInfo("skills", [...skills, skill]);

        setSkill("");
    };

    const deleteSkill = (skillName) => () => {
        const newSkills = skills.filter((el) => el !== skillName);
        updateUserOnboardingInfo("skills", newSkills);
    };

    const updateUserInfo = async () => {
        setDisplayLoader(true);
        const formData = new FormData();

        formData.append("userImg", userImg);
        formData.append("userInfo", JSON.stringify(userOnboardingInfo));

        const res = await patchRequest({
            endpoint: `/users/${currentUser?._id}`,
            data: formData,
        });

        setDisplayLoader(false);

        if (res.ok) {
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
                        <input
                            className="border border-black w-full p-2 text-md"
                            placeholder="Press enter to add multiple skills...."
                            onChange={(e) => setSkill(e.target.value)}
                            value={skill}
                        />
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
