import { useEffect, useState } from "react";
import { MdKeyboardDoubleArrowRight } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import validator from "validator";
import UserAvatar from "../../assets/images/User-avatar.png";
import ConversationImage from "../../assets/images/onboarding-page-img.svg";
import { showNotification, useUserAuthContext } from "../../utils";
import { Typography } from "@material-tailwind/react";
import { Step1, Step2, Step3, Step4, Step5, Step6 } from "./UserOnboarding";

export const UserOnboarding = () => {
    const { currentUser, setCurrentUser } = useUserAuthContext();

    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const totalStep = 6;

    // State to store the image file
    const [userImg, setUserImg] = useState(null);

    useEffect(() => {
        if (!currentUser?.firstLogIn) {
            navigate("/");
        }
    }, []);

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
