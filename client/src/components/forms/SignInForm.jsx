import { Input } from "@material-tailwind/react";
import PropTypes from "prop-types";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { NormalButton } from "../../components";
import {
    apiHandler,
    createCookie,
    showNotification,
    useUserAuthContext,
} from "../../utils";
import { COOKIE_NAMES } from "../../constants";

const SignInForm = ({ authPageContainerRef, setDisplayLoader }) => {
    const { setAuthToken } = useUserAuthContext();

    const navigate = useNavigate();

    const defaultAuthInfo = {
        email: "",
        password: "",
    };

    const [authInfo, setAuthInfo] = useState(defaultAuthInfo);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setAuthInfo((prevAuthInfo) => {
            return { ...prevAuthInfo, [name]: value };
        });
    };

    const submitHandler = async (e) => {
        e.preventDefault();

        setDisplayLoader(true);

        const res = await apiHandler.postRequest({
            endpoint: "/auth/login",
            data: authInfo,
        });

        setDisplayLoader(false);

        if (res.ok) {
            showNotification({
                icon: "success",
                title: "Success!",
                message: res.message,
            });

            const { user, authToken } = res.data;

            setAuthInfo(defaultAuthInfo);

            setAuthToken(authToken);

            createCookie(COOKIE_NAMES.AUTH_TOKEN, authToken, 7);
            createCookie(COOKIE_NAMES.ROLE, user.role, 7);

            if (user.role === "admin") {
                navigate("/dashboard", { replace: true });
                return;
            }

            if (user.firstLogIn) {
                console.log(user.firstLogin);
                navigate("/onboarding", { replace: true });
            } else {
                navigate("/", { replace: true });
            }

            return;
        }

        showNotification({
            icon: "error",
            title: "Error!",
            message: res.message,
        });
    };

    return (
        <form onSubmit={submitHandler} className="sign-in-form w-full lg:w-[80%]">
            <div>
                <h2 className="font-bold text-2xl">Sign in</h2>
                <p className="text-gray-600 text-sm mt-1">
                    to Learn, Network, and Thrive
                </p>
            </div>

            <div className="mt-8 space-y-4">
                <Input
                    type="email"
                    label="Email"
                    name="email"
                    onChange={handleChange}
                    value={authInfo.email}
                    required
                />
                <Input
                    type="password"
                    label="password"
                    name="password"
                    onChange={handleChange}
                    value={authInfo.password}
                    autoComplete="off"
                    required
                />
            </div>

            <div className="mt-2 mb-6 ">
                <Link to="/forgot-password">
                    <span className="mt-3 text-blue-600">forgotten password ?</span>
                </Link>
            </div>

            <div>
                <NormalButton type="submit">Sign in</NormalButton>
            </div>

            <p>
                Don&apos;t have an account?{" "}
                <button
                    className="mt-4 underline text-blue-600"
                    type="button"
                    onClick={() => {
                        if (authPageContainerRef.current) {
                            authPageContainerRef.current.classList.add("sign-up-mode");
                        }
                    }}
                >
                    Sign up
                </button>{" "}
            </p>
        </form>
    );
};

SignInForm.propTypes = {
    authPageContainerRef: PropTypes.shape({
        current: PropTypes.elementType,
    }).isRequired,
    setDisplayLoader: PropTypes.func.isRequired,
};

export default SignInForm;
