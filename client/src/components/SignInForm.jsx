import { Input } from "@material-tailwind/react";
import { useState } from "react";
import Swal from "sweetalert2";
import { postRequest } from "../utils/api";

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
            });
            return;
        }

        Swal.fire({
            icon: "error",
            title: "Error!",
            text: res.message,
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

            <div className="my-8 space-y-4">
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

export default SignInForm;
