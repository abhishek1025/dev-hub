import { Input } from "@material-tailwind/react";
import { NormalButton } from "components/Buttons";
import { PropTypes } from "prop-types";
import { useState } from "react";
import Swal from "sweetalert2";
import { postRequest } from "utils/api";

const SignUpForm = ({ authPageContainerRef, setDisplayLoader }) => {
    const defaultUserInfo = {
        name: "",
        email: "",
        address: "",
        password: "",
        confirmPassword: "",
    };

    const [userInfo, setUserInfo] = useState(defaultUserInfo);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserInfo((prevUserInfo) => {
            return { ...prevUserInfo, [name]: value };
        });
    };

    const submitHandler = async (e) => {
        e.preventDefault();

        if (userInfo.password !== userInfo.confirmPassword) {
            Swal.fire({
                icon: "error",
                title: "Error!",
                text: "Passwords do not match, please check your passwords.",
                confirmButtonColor: "#28ABF8",
            });
            return;
        }

        setDisplayLoader(true);

        const res = await postRequest({
            endpoint: "/users",
            data: userInfo,
        });

        setDisplayLoader(false);

        if (res.ok) {
            Swal.fire({
                icon: "success",
                title: "Success!",
                text: res.message,
                confirmButtonColor: "#28ABF8",
            });

            setUserInfo(defaultUserInfo);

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
            className="sign-up-form w-full lg:w-[80%]"
            onSubmit={submitHandler}
        >
            {/* Sign up form title */}
            <div>
                <h2 className="font-bold text-2xl">Create your account</h2>
                <p className="text-gray-600 text-sm mt-1">
                    to be a part of something great.
                </p>
            </div>

            <div className="my-8 space-y-4">
                <Input
                    type="text"
                    label="Name"
                    name="name"
                    onChange={handleChange}
                    value={userInfo.name}
                    required
                />
                <Input
                    type="email"
                    label="Email"
                    name="email"
                    onChange={handleChange}
                    value={userInfo.email}
                    required
                />
                <Input
                    type="text"
                    label="Address"
                    name="address"
                    onChange={handleChange}
                    value={userInfo.address}
                    required
                />
                <Input
                    type="password"
                    label="Password"
                    name="password"
                    onChange={handleChange}
                    value={userInfo.password}
                    required
                    autoComplete="on"
                />
                <Input
                    type="password"
                    label="Confirm Password"
                    name="confirmPassword"
                    onChange={handleChange}
                    value={userInfo.confirmPassword}
                    required
                    autoComplete="on"
                />
            </div>

            <div>
                <NormalButton type="submit">Sign in</NormalButton>
            </div>

            <p className="mt-2">
                Already have an account?{" "}
                <button
                    className="mt-3 underline text-blue-600"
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
    );
};

SignUpForm.propTypes = {
    authPageContainerRef: PropTypes.shape({
        current: PropTypes.elementType,
    }).isRequired,
    setDisplayLoader: PropTypes.func.isRequired,
};

export default SignUpForm;
