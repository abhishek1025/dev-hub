import React, { useState } from "react";
import { Loader, PageTitle } from "../../components";
import { Button, Input } from "@material-tailwind/react";
import { patchRequest, postRequest, showNotification, useUserAuthContext } from "../../utils";

const ChangePasswordPage = () => {
    const { currentUser } = useUserAuthContext();

    const defaultPasswordInfo = {
        newPassword: "",
        oldPassword: "",
        confirmNewPassword: "",
    };

    const [passwordInfo, setPasswordInfo] = useState(defaultPasswordInfo);

    const { newPassword, confirmNewPassword, oldPassword } = passwordInfo;

    const [displayLoader, setDisplayLoader] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPasswordInfo({ ...passwordInfo, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmNewPassword) {
            showNotification({
                title: "Error",
                message: "New Passwords do not match",
                icon: "error",
            });
        }

        setDisplayLoader(true);

        const res = await patchRequest({
            endpoint: `/auth/change-password/`,
            data: {
                oldPassword,
                newPassword,
                email: currentUser?.email,
            },
        });

        setDisplayLoader(false);

        if (!res.ok) {
            showNotification({
                title: "Error",
                message: res.message,
                icon: "error",
            });
            return;
        }

        showNotification({
            title: "Success",
            message: res.message,
            icon: "success",
        });

        setPasswordInfo(defaultPasswordInfo);
    };

    return (
        <>
            {displayLoader && <Loader />}

            <div className="bg-white p-6 rounded-lg px-2 md:px-5 py-5 md:pt-3 h-full">
                <PageTitle title="Change Password" />

                <form onSubmit={handleSubmit}>
                    <div className="w-[40%] my-6 space-y-4">
                        <Input
                            size="md"
                            label="Old Password"
                            name="oldPassword"
                            type="password"
                            onChange={handleChange}
                            value={passwordInfo.oldPassword}
                            required
                        />

                        <Input
                            size="md"
                            label="New Password"
                            name="newPassword"
                            type="password"
                            onChange={handleChange}
                            value={passwordInfo.newPassword}
                            required
                        />

                        <Input
                            size="md"
                            label="Confirm New Password"
                            name="confirmNewPassword"
                            onChange={handleChange}
                            type="password"
                            value={passwordInfo.confirmNewPassword}
                            required
                        />
                    </div>

                    <Button size="sm" type="submit">
                        Change Password
                    </Button>
                </form>
            </div>
        </>
    );
};

export default ChangePasswordPage;
