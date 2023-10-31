import { useRef, useState } from "react";
import { CiLogin, CiLogout, CiSettings } from "react-icons/ci";
import { RxCross2 } from "react-icons/rx";
import { Link, NavLink } from "react-router-dom";
import { v4 as uuid4 } from "uuid";
import { SIDEBAR_LINKS } from "../constants/SidebarLinks";

import { GiHamburgerMenu } from "react-icons/gi";

const LOGO = () => (
    <Link to="/">
        <p className="text-xl">
            Dev
            <span className="font-bold text-blue-500">Hub</span>
        </p>
    </Link>
);

const Header = () => {
    const [displayDropdown, setDisplayDropdown] = useState(false);

    const mobileView = window.screen.width < 768;

    if (mobileView) {
        return <MobileViewHeader />;
    }
    return (
        <header className="px-8 py-3 flex items-center justify-between border-b">
            {/* Logo */}
            <LOGO />

            {/* SearchBox */}
            <section className="w-[400px]">
                <div className="flex bg-gray-200 rounded-3xl">
                    <div className="flex w-10 items-center justify-center p-6">
                        <svg
                            viewBox="0 0 20 20"
                            aria-hidden="true"
                            className="pointer-events-none absolute w-5 fill-gray-700 transition"
                        >
                            <path d="M16.72 17.78a.75.75 0 1 0 1.06-1.06l-1.06 1.06ZM9 14.5A5.5 5.5 0 0 1 3.5 9H2a7 7 0 0 0 7 7v-1.5ZM3.5 9A5.5 5.5 0 0 1 9 3.5V2a7 7 0 0 0-7 7h1.5ZM9 3.5A5.5 5.5 0 0 1 14.5 9H16a7 7 0 0 0-7-7v1.5Zm3.89 10.45 3.83 3.83 1.06-1.06-3.83-3.83-1.06 1.06ZM14.5 9a5.48 5.48 0 0 1-1.61 3.89l1.06 1.06A6.98 6.98 0 0 0 16 9h-1.5Zm-1.61 3.89A5.48 5.48 0 0 1 9 14.5V16a6.98 6.98 0 0 0 4.95-2.05l-1.06-1.06Z" />
                        </svg>
                    </div>
                    <input
                        type="text"
                        className="w-full bg-gray-200 pl-2 text-base outline-0 placeholder:font-normal placeholder-transparent placeholder:text-gray-700 rounded-3xl"
                        placeholder="Search Globally..."
                        id=""
                    />
                </div>
            </section>

            {/* Profile Section */}
            <section>
                <div
                    className={`w-[70px] h-[70px] rounded-full relative ${
                        displayDropdown && "outline outline-blue-500"
                    }`}
                    onClick={() => setDisplayDropdown(!displayDropdown)}
                >
                    <img
                        src="https://img.freepik.com/free-vector/isolated-young-handsome-man-different-poses-white-background-illustration_632498-859.jpg?w=1380&t=st=1698566945~exp=1698567545~hmac=2fc8af20d03245e69977bec24456963cb4b37be25036da41c383eda5a6df4114"
                        alt="User"
                        className="w-full  cursor-pointer rounded-full"
                    />

                    {/* Dropdown */}
                    {displayDropdown && (
                        <div className="absolute z-20 transform -translate-x-[80%] translate-y-3  w-[320px] shadow-lg bg-white py-6 rounded-lg">
                            {/* Image and Name */}
                            <div className="flex items-center gap-x-3 px-6">
                                <img
                                    src="https://img.freepik.com/free-vector/isolated-young-handsome-man-different-poses-white-background-illustration_632498-859.jpg?w=1380&t=st=1698566945~exp=1698567545~hmac=2fc8af20d03245e69977bec24456963cb4b37be25036da41c383eda5a6df4114"
                                    alt="User"
                                    className="w-[50px] h-[50px] rounded-full outline outline-blue-500"
                                />
                                <p className="font-semibold text-lg">
                                    Abhishek Shrestha
                                </p>
                            </div>

                            <div className="border-b mt-4"></div>

                            {/* Other Links */}
                            <div className="mt-4">
                                <Link to="">
                                    <div className="flex items-center space-x-5 text-gray-800 hover:bg-gray-100 px-6 py-3">
                                        <CiSettings size="25px" />
                                        <p>Manage Account</p>
                                    </div>
                                </Link>

                                <Link to="">
                                    <div className="flex items-center space-x-5 text-gray-800 hover:bg-gray-100 px-6 py-3">
                                        <CiLogout size="25px" />
                                        <p>Sign out</p>
                                    </div>
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </header>
    );
};

export default Header;

const MobileViewHeader = () => {
    const mobMenuRef = useRef(null);
    const mobHeaderRef = useRef(null);

    const displayMenu = () => {
        if (mobMenuRef.current) {
            mobMenuRef.current.classList.add("w-full");
            mobMenuRef.current.classList.add("overflow-auto");
            mobMenuRef.current.classList.remove("overflow-hidden");
        }
    };

    const closeMenu = () => {
        if (mobMenuRef.current) {
            mobMenuRef.current.classList.remove("w-full");
            mobMenuRef.current.classList.remove("overflow-auto");
            mobMenuRef.current.classList.add("overflow-hidden");
        }
    };

    return (
        <>
            {/* Header */}
            <div
                className="px-3 py-5 border-b flex items-center justify-between bg-white sticky top-0"
                ref={mobHeaderRef}
            >
                <div onClick={displayMenu}>
                    <GiHamburgerMenu size="30px" />
                </div>

                <LOGO />
            </div>

            {/* Menu */}
            <div
                className="fixed bg-black w-0 top-0 left-0 bg-opacity-40 transition-all duration-150 overflow-scroll z-10"
                style={{
                    height: window.innerHeight,
                }}
                ref={mobMenuRef}
            >
                <div className="flex flex-col h-full bg-white w-[80%] overflow-scroll py-4 px-4">
                    <div>
                        {/* Image and Name */}
                        <div className="flex items-center justify-between">
                            <img
                                src="https://img.freepik.com/free-vector/isolated-young-handsome-man-different-poses-white-background-illustration_632498-859.jpg?w=1380&t=st=1698566945~exp=1698567545~hmac=2fc8af20d03245e69977bec24456963cb4b37be25036da41c383eda5a6df4114"
                                alt="User"
                                className="w-[50px] h-[50px] rounded-full outline outline-blue-500"
                            />

                            <div onClick={closeMenu}>
                                <RxCross2 size="30px" />
                            </div>
                        </div>

                        <p className="font-semibold text-lg mt-4">
                            Abhishek Shrestha
                        </p>
                    </div>

                    <ul className="flex-1 py-5">
                        {SIDEBAR_LINKS.map(({ text, icon, path }) => (
                            <NavLink
                                to={path}
                                key={uuid4()}
                                onClick={closeMenu}
                            >
                                {({ isActive }) => (
                                    <li
                                        className={`
                                            relative flex items-center py-2 px-3 mb-5 rounded-md cursor-pointer
                                            transition-colors group
                                            ${
                                                isActive
                                                    ? "bg-gradient-to-tr from-blue-200 to-blue-100 text-blue-800"
                                                    : "hover:bg-blue-50 text-gray-600"
                                            }
                                        `}
                                    >
                                        {icon}
                                        <span className="overflow-hidden transition-all w-full ml-3">
                                            {text}
                                        </span>
                                    </li>
                                )}
                            </NavLink>
                        ))}
                    </ul>

                    <Link to="/authentication">
                        <div className="border-t flex items-center gap-x-4 transition-all h-[50px] hover:text-blue-700">
                            <CiLogin size="25px" />
                            Sign In
                        </div>
                    </Link>
                </div>
            </div>
        </>
    );
};
