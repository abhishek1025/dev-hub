import { Input } from "@material-tailwind/react";
import { NormalButton } from "components/Buttons";
import PropTypes from "prop-types";
import { useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { postRequest } from "utils/api";

const SignInForm = ({ authPageContainerRef, setDisplayLoader }) => {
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

        const res = await postRequest({
            endpoint: "/auth/login",
            data: authInfo,
        });
        setDisplayLoader(false);

        if (res.ok) {
            Swal.fire({
                icon: "success",
                title: "Success!",
                text: res.message,
                confirmButtonColor: "#28ABF8",
            });

            setAuthInfo(defaultAuthInfo);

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
        <form
            onSubmit={submitHandler}
            className="sign-in-form w-full lg:w-[80%]"
        >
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
                    <span className="mt-3 text-blue-600">
                        forgotten password ?
                    </span>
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
    );
};

SignInForm.propTypes = {
    authPageContainerRef: PropTypes.shape({
        current: PropTypes.elementType,
    }).isRequired,
    setDisplayLoader: PropTypes.func.isRequired,
};

export default SignInForm;
