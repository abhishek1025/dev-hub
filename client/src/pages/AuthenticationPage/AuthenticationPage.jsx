import { useRef } from "react";
import "./authenticationPage.scss";

import WebDevImg from "../../assets/WebDevImg.svg";
import FeelingProudImg from "../../assets/FeelingProudImg.svg";
import { Input } from "@material-tailwind/react";

const AuthenticationPage = () => {
    const authPageContainerRef = useRef(null);

    return (
        <div className="auth-page-container" ref={authPageContainerRef}>
            {/*  */}
            <div className="forms-container">
                <div className="signin-signup">
                    {/* Sign in form */}
                    <form action="#" className="sign-in-form w-full lg:w-[80%]">
                        <div>
                            <h2 className="font-bold text-2xl">Sign in</h2>
                            <p className="text-gray-600 text-sm mt-1">
                                to Learn, Network, and Thrive
                            </p>
                        </div>

                        <div className="my-8 space-y-4">
                            <Input type="email" label="Email" required />
                            <Input type="password" label="Password" required />
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="bg-blue-400 hover:bg-blue-600 text-white py-3 rounded-lg w-full"
                            >
                                Sign in
                            </button>
                        </div>

                        <p>
                            Don&apos;t have an account?{" "}
                            <button
                                className="mt-3 underline text-blue-600"
                                id="sign-up-btn"
                                type="button"
                                onClick={() => {
                                    if (authPageContainerRef.current) {
                                        authPageContainerRef.current.classList.add(
                                            "sign-up-mode"
                                        );
                                    }
                                }}
                            >
                                Sign up
                            </button>{" "}
                        </p>
                    </form>

                    {/* Sign up form */}
                    <form action="#" className="sign-up-form w-full lg:w-[80%]">
                        {/* Sign up form title */}
                        <div>
                            <h2 className="font-bold text-2xl">
                                Create your account
                            </h2>
                            <p className="text-gray-600 text-sm mt-1">
                                to be a part of something great.
                            </p>
                        </div>

                        <div className="my-8 space-y-4">
                            <Input type="text" label="Name" required />
                            <Input type="email" label="Email" required />
                            <Input type="text" label="Address" required />
                            <Input type="password" label="Password" required />
                            <Input
                                type="text"
                                label="Confirm Password"
                                required
                            />
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="bg-blue-400 hover:bg-blue-600 text-white py-3 rounded-lg w-full"
                            >
                                Sign Up
                            </button>
                        </div>

                        <p className="mt-2">
                            Already have an account?{" "}
                            <button
                                className="mt-3 underline text-blue-600"
                                id="sign-up-btn"
                                type="button"
                                onClick={() => {
                                    if (authPageContainerRef.current) {
                                        authPageContainerRef.current.classList.remove(
                                            "sign-up-mode"
                                        );
                                    }
                                }}
                            >
                                Sign in
                            </button>{" "}
                        </p>
                    </form>
                </div>
            </div>

            <div className="panels-container">
                <div className="panel left-panel">
                    <div className="content">
                        <h3 className="text-lg">Developer&apos;s Hub</h3>
                        <p className="pt-2">
                            Empowering Nepali developers to build the future
                        </p>
                    </div>
                    <img src={WebDevImg} className="image" alt="" />
                </div>

                <div className="panel right-panel">
                    <div className="content">
                        <div className="content">
                            <h3 className="text-lg">Developer&apos;s Hub</h3>
                            <p className="pt-2">
                                Empowering Nepali developers to build the future
                            </p>
                        </div>
                    </div>
                    <img src={FeelingProudImg} className="image" alt="" />
                </div>
            </div>
        </div>
    );
};

export default AuthenticationPage;
