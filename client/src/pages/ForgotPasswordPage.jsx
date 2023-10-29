import { Input } from "@material-tailwind/react";
import { ButtonWithHoverEffect, NormalButton } from "components/Buttons";
import Loader from "components/Loader";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { showNotification } from "utils/alerts";
import { postRequest } from "utils/api";

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [verificationCode, setVerificationCode] = useState("");

    const [isVerificationCodeSent, setIsVerificationCodeSent] = useState(false);

    const [displayLoader, setDisplayLoader] = useState(false);

    const navigate = useNavigate();

    const sendVerificationCode = async () => {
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
            setIsVerificationCodeSent(true);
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
        if (!email || !password || !verificationCode) {
            showNotification({
                icon: "error",
                title: "Error!",
                message: "Please fill out all fields in the form.",
            });
            return;
        }

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/auth/forgot-password",
            data: { email, newPassword: password, verificationCode },
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });

            setEmail("");
            setVerificationCode("");
            setPassword("");
            setIsVerificationCodeSent(false);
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
                    <h1 className="text-3xl font-bold text-center">
                        Forgot Password
                    </h1>

                    {isVerificationCodeSent ? (
                        <p className="text-center text-gray-600 text-sm mt-4">
                            ** The code will be sent to the email will be
                            expired within{" "}
                            <span className="text-red-500">5 minutes</span>
                            **
                        </p>
                    ) : (
                        <p className="text-center text-gray-600 text-sm mt-4">
                            ** The code will be sent to the email you entered!
                            **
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

                        {isVerificationCodeSent && (
                            <>
                                <Input
                                    type="text"
                                    label="Code"
                                    name="verificationCode"
                                    onChange={(e) =>
                                        setVerificationCode(e.target.value)
                                    }
                                    value={verificationCode}
                                    required
                                />

                                <Input
                                    type="password"
                                    label="password"
                                    name="password"
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    value={password}
                                    autoComplete="off"
                                    required
                                />
                            </>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 md:grid-y-0 md:gap-x-8 w-full text-sm lg:text-base">
                            {isVerificationCodeSent ? (
                                <>
                                    <NormalButton
                                        type="button"
                                        onClick={() => {
                                            setIsVerificationCodeSent(false);
                                            setVerificationCode("");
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
                                        onClick={() =>
                                            navigate("/authentication")
                                        }
                                    >
                                        Cancel
                                    </NormalButton>

                                    <ButtonWithHoverEffect
                                        type="button"
                                        className="m-0"
                                        onClick={sendVerificationCode}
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
