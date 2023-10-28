import { Input } from "@material-tailwind/react";
import { ButtonWithHoverEffect, NormalButton } from "components/Buttons";
import Loader from "components/Loader";
import { useEffect, useState } from "react";
import { BsCheck2Circle } from "react-icons/bs";
import { RxCrossCircled } from "react-icons/rx";
import Modal from "react-modal";
import { Link, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import { postRequest } from "utils/api";

const EmailVerificationPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const verificationToken = searchParams.get("verificationToken");
    const [displayLoader, setDisplayLoader] = useState(true);
    const [isVerified, setIsVerified] = useState(false);
    useEffect(() => {
        const verifyUser = async () => {
            const res = await fetch("/api/users/verification", {
                method: "GET",
                headers: { Authorization: `Bearer ${verificationToken}` },
            });

            setDisplayLoader(false);

            if (res.ok) {
                setIsVerified(true);
            }
        };
        verifyUser();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (displayLoader) {
        return <Loader />;
    }

    if (!isVerified) {
        return <NotVerifiedComponent />;
    }

    return (
        <div className="bg-gray-300 h-[100vh] border flex items-center justify-center">
            <div className="bg-white text-center w-[90%] lg:w-[45%] h-[300px] lg:h-[350px] flex flex-col items-center justify-center gap-y-5 relative p-">
                <div className="text-7xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[230%] lg:-translate-y-[250%] h-[90px] w-[90px] bg-gray-300 rounded-full flex items-center justify-center absolute">
                    <BsCheck2Circle className="text-green-600" />
                </div>
                <h1 className="text-4xl lg:text-6xl font-bold">Thank you</h1>
                <p className="text-gray-600">
                    You have verified your email successfully <br />
                    <Link to="/authentication">
                        <span className="text-blue-600 underline font-semibold cursor-pointer">
                            Click here
                        </span>{" "}
                    </Link>{" "}
                    to sign in
                </p>
            </div>
        </div>
    );
};

export default EmailVerificationPage;

const NotVerifiedComponent = () => {
    const [email, setEmail] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [displayLoader, setDisplayLoader] = useState(false);

    const submitHandler = async (e) => {
        e.preventDefault();

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/users/verification/",
            data: {
                email,
            },
        });
        setDisplayLoader(false);

        if (res.ok) {
            Swal.fire({
                icon: "success",
                title: "Success!",
                text: res.message,
                confirmButtonColor: "#28ABF8",
            });

            setEmail("");
            setIsModalOpen(false);

            return;
        }

        Swal.fire({
            icon: "error",
            title: "Error!",
            text: res.message,
            confirmButtonColor: "#28ABF8",
        });
    };

    return (
        <>
            {displayLoader && <Loader />}
            <div className="bg-gray-300 h-[100vh] border flex items-center justify-center">
                <div className="bg-white text-center w-[90%] lg:w-[45%] h-[300px] lg:h-[350px] flex flex-col items-center justify-center gap-y-4 relative p-">
                    <div className="text-7xl top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[230%] lg:-translate-y-[250%] h-[90px] w-[90px] bg-gray-300 rounded-full flex items-center justify-center absolute">
                        <RxCrossCircled className="text-red-600" />
                    </div>

                    <h1 className="text-2xl lg:text-3xl font-bold">
                        Unable to verify the email
                    </h1>

                    <p className="text-gray-600">
                        The verification link that was sent to you has expired.{" "}
                        <br />
                        Please request a new verification link.
                    </p>

                    <ButtonWithHoverEffect
                        type="button"
                        className="w-[80%] lg:w-[40%]"
                        onClickHandler={() => setIsModalOpen(true)}
                    >
                        Resend Verification Link
                    </ButtonWithHoverEffect>

                    <Modal
                        isOpen={isModalOpen}
                        style={{
                            overlay: {
                                backgroundColor: "rgba(0,0,0,0.7)",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                            },
                            content: {
                                position: "relative",
                                border: "none",
                                background: "#fff",
                                overflow: "auto",
                                padding: "20px",
                            },
                        }}
                        className="w-[90%] lg:w-[45%]"
                    >
                        <div className="flex justify-end w-full mb-8">
                            <button
                                type="button"
                                className="cursor-pointer"
                                onClick={() => setIsModalOpen(false)}
                            >
                                <RxCrossCircled className="text-red-600 text-3xl" />
                            </button>
                        </div>

                        <form
                            className="w-full lg:w-[80%] m-auto flex items-center justify-center flex-col space-y-5"
                            onSubmit={submitHandler}
                        >
                            <Input
                                type="email"
                                label="Email"
                                name="email"
                                onChange={(e) => setEmail(e.target.value)}
                                value={email}
                                required
                            />
                            <NormalButton
                                type="submit"
                                className="w-[50%] text-sm"
                            >
                                Send Link
                            </NormalButton>
                        </form>
                    </Modal>
                </div>
            </div>
        </>
    );
};
