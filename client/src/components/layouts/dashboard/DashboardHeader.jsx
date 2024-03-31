import { useState } from "react";
import { CiLogout, CiSettings } from "react-icons/ci";
import { Link } from "react-router-dom";
import DefaultProfileImg from "../../../assets/images/default-img.avif";
import { formatImageUrl, useHandleLogOut, useUserAuthContext } from "../../../utils";
import { SlLock } from "react-icons/sl";

const LOGO = () => (
    <Link to="/dashboard">
        <p className="text-xl">
            Dev
            <span className="font-bold text-blue-500">Hub</span>
        </p>
    </Link>
);

const DashboardHeader = () => {
    const [displayDropdown, setDisplayDropdown] = useState(false);
    const { currentUser } = useUserAuthContext();
    const handleLogOut = useHandleLogOut();

    return (
        <header className="px-8 py-3 flex items-center justify-between border-b h-[80px]">
            {/* Logo */}
            <LOGO />

            {/* Profile Section */}
            <section>
                {currentUser ? (
                    <div
                        className={`w-[55px] h-[55px] rounded-full relative ${
                            displayDropdown && "outline outline-blue-500"
                        }`}
                        onClick={() => {
                            setDisplayDropdown(!displayDropdown);
                        }}
                    >
                        <img
                            src={formatImageUrl(currentUser?.userImg)}
                            alt="User"
                            className="w-full h-full cursor-pointer rounded-full"
                        />

                        {/* Dropdown */}
                        {displayDropdown && (
                            <div className="absolute z-50 transform -translate-x-[80%] translate-y-3  w-[320px] shadow-lg bg-white py-6 rounded-lg">
                                {/* Image and Name */}
                                <div className="flex items-center gap-x-3 px-6">
                                    <img
                                        src={formatImageUrl(currentUser?.userImg)}
                                        className="w-[50px] h-[50px] rounded-full"
                                    />
                                    <p className="font-semibold text-lg">
                                        {currentUser?.name}
                                    </p>
                                </div>

                                <div className="border-b mt-4"></div>

                                {/* Other Links */}
                                <div className="mt-4">
                                    <Link to="profile">
                                        <div className="flex items-center space-x-5 text-gray-800 hover:bg-gray-100 px-6 py-3">
                                            <CiSettings size="25px" />
                                            <p>Manage Account</p>
                                        </div>
                                    </Link>

                                    <Link to="change-password">
                                        <div className="flex items-center space-x-5 text-gray-800 hover:bg-gray-100 px-6 py-3">
                                            <SlLock size="20px" />
                                            <p>Change Password</p>
                                        </div>
                                    </Link>

                                    <div
                                        className="flex items-center space-x-5 text-gray-800 hover:bg-gray-100 px-6 py-3"
                                        onClick={handleLogOut}
                                    >
                                        <CiLogout size="25px" />
                                        <p>Sign out</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-[55px] h-[55px] rounded-full  ">
                        <img
                            src={DefaultProfileImg}
                            alt="User"
                            className="w-full h-full cursor-pointer rounded-full"
                        />
                    </div>
                )}
                {/* <LuUserCircle2 size={55} /> */}
            </section>
        </header>
    );
};

export default DashboardHeader;
