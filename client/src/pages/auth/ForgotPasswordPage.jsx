import { Input } from "@material-tailwind/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { showNotification, postRequest } from "../../utils";

import { ButtonWithHoverEffect, NormalButton, Loader, PageTitle } from "../../components";
import validator from "validator";

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [OTPCode, setOTPCode] = useState("");

    const [isOTPCodeSent, setIsOTPCodeSent] = useState(false);

    const [displayLoader, setDisplayLoader] = useState(false);

    const navigate = useNavigate();

    const sendOTPCode = async () => {
        if (!email) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "Please enter your email address.",
            });
            return;
        }

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/auth/generate-otp",
            data: { email: email },
        });

        setDisplayLoader(false);

        if (res.ok) {
            setIsOTPCodeSent(true);
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });

            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    const changePassword = async () => {
        if (!email || !password || !OTPCode) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "Please fill out all fields in the form.",
            });
            return;
        }

        if (!validator.isStrongPassword(password)) {
            showNotification({
                icon: "error",
                title: "Error!",
                message:
                    "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character.",
            });
            return;
        }

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/auth/forgot-password",
            data: { email, newPassword: password, OTPCode },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });

            setEmail("");
            setOTPCode("");
            setPassword("");
            setIsOTPCodeSent(false);
            navigate("/authentication");

            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    return (
        <>
            {displayLoader && <Loader />}

            <div className="bg-gray-400 h-[100vh] flex items-center justify-center">
                <div className="bg-white w-[90%] md:w-[60%] lg:w-[40%] border-gray-400 rounded px-5 py-8">
                    {/* <h1 className="text-3xl font-bold text-center"></h1> */}

                    <PageTitle title="Forgot Password" className="text-center" />

                    {isOTPCodeSent ? (
                        <p className="text-center text-gray-600 text-sm mt-4">
                            ** The code will be sent to the email will be expired within{" "}
                            <span className="text-red-500">5 minutes</span>
                            **
                        </p>
                    ) : (
                        <p className="text-center text-gray-600 text-sm mt-4">
                            ** The code will be sent to the email you entered! **
                        </p>
                    )}

                    <div className="w-full md:w-[80%] m-auto mt-8 flex flex-col justify-center items-center gap-y-5">
                        <Input
                            type="email"
                            label="Email"
                            name="email"
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            required
                        />

                        {isOTPCodeSent && (
                            <>
                                <Input
                                    type="text"
                                    label="Code"
                                    name="verificationCode"
                                    onChange={(e) => setOTPCode(e.target.value)}
                                    value={OTPCode}
                                    required
                                />

                                <Input
                                    type="password"
                                    label="password"
                                    name="password"
                                    onChange={(e) => setPassword(e.target.value)}
                                    value={password}
                                    autoComplete="off"
                                    required
                                />
                            </>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 md:grid-y-0 md:gap-x-8 w-full text-sm lg:text-base">
                            {isOTPCodeSent ? (
                                <>
                                    <NormalButton
                                        type="button"
                                        onClick={() => {
                                            setIsOTPCodeSent(false);
                                            setOTPCode("");
                                            setPassword("");
                                        }}
                                    >
                                        Go Back
                                    </NormalButton>

                                    <ButtonWithHoverEffect
                                        type="button"
                                        className="m-0"
                                        onClick={changePassword}
                                    >
                                        Change Password
                                    </ButtonWithHoverEffect>
                                </>
                            ) : (
                                <>
                                    <NormalButton
                                        type="button"
                                        onClick={() => navigate("/authentication")}
                                    >
                                        Cancel
                                    </NormalButton>

                                    <ButtonWithHoverEffect
                                        type="button"
                                        className="m-0"
                                        onClick={sendOTPCode}
                                    >
                                        Continue
                                    </ButtonWithHoverEffect>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ForgotPasswordPage;
