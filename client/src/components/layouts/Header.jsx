import { useEffect, useRef, useState } from "react";
import { CiLogin, CiLogout, CiSettings } from "react-icons/ci";
import { GiHamburgerMenu } from "react-icons/gi";
import { RxCross2 } from "react-icons/rx";
import { SlLock } from "react-icons/sl";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { v4 as uuid4 } from "uuid";
import DefaultProfileImg from "../../assets/images/default-img.avif";
import { SIDEBAR_LINKS } from "../../constants";
import { formatImageUrl, useHandleLogOut, useUserAuthContext } from "../../utils";

const LOGO = () => (
    <Link to="/">
        <p className="text-xl">
            Dev
            <span className="font-bold text-blue-500">Hub</span>
        </p>
    </Link>
);

const Header = () => {
    const handleLogOut = useHandleLogOut();
    const [displayDropdown, setDisplayDropdown] = useState(false);
    const [searchText, setSearchText] = useState("");

    const { currentUser } = useUserAuthContext();

    const location = useLocation();
    const navigate = useNavigate();

    const mobileView = window.screen.width < 768;

    useEffect(() => {
        const isThisSearchPage = location.pathname.startsWith("/search");

        if (!isThisSearchPage) {
            setSearchText("");
        }

        if (isThisSearchPage) {
            const searchQuery = location.search.slice(1).split("&")[0].split("=")[1];
            setSearchText(searchQuery.replaceAll("%20", " "));
        }
    }, [location.pathname, location.search]);

    if (mobileView) {
        return <MobileViewHeader />;
    }
    return (
        <header className="px-8 py-3 flex items-center justify-between border-b h-[80px] ">
            {/* Logo */}
            <LOGO />

            {/* SearchBox */}
            <section className="w-[500px] relative">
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
                        value={searchText}
                        onChange={(e) => {
                            setSearchText(e.target.value);
                            navigate(`/search?q=${e.target.value}`);
                        }}
                    />
                </div>
            </section>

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
                                    <Link to={`profile/${currentUser._id}`}>
                                        <div className="flex items-center space-x-5 text-gray-800 hover:bg-gray-100 px-6 py-3">
                                            <CiSettings size="25px" />
                                            <p>Manage Account</p>
                                        </div>
                                    </Link>

                                    <Link to="/change-password">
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
                        <Link to="/authentication">
                            <img
                                src={DefaultProfileImg}
                                alt="User"
                                className="w-full h-full cursor-pointer rounded-full"
                            />
                        </Link>
                    </div>
                )}
            </section>
        </header>
    );
};

export default Header;

const MobileViewHeader = () => {
    const mobMenuRef = useRef(null);
    const mobHeaderRef = useRef(null);
    const handleLogOut = useHandleLogOut();

    const { authToken, currentUser } = useUserAuthContext();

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
                        {/*  Image and Name  */}
                        {currentUser ? (
                            <>
                                <div className="flex items-center justify-between">
                                    <img
                                        src={formatImageUrl(currentUser.userImg)}
                                        alt="User"
                                        className="w-[50px] h-[50px] rounded-full outline outline-blue-500"
                                    />

                                    <div onClick={closeMenu}>
                                        <RxCross2 size="30px" />
                                    </div>
                                </div>
                                <p className="font-semibold text-lg mt-4">
                                    {currentUser.name}
                                </p>
                            </>
                        ) : (
                            <div className="w-[55px] h-[55px] rounded-full  ">
                                <img
                                    src={DefaultProfileImg}
                                    alt="User"
                                    className="w-full h-full cursor-pointer rounded-full"
                                />
                            </div>
                        )}
                    </div>

                    <ul className="flex-1 py-5 pb-20">
                        {SIDEBAR_LINKS.map(({ text, icon, path }) => (
                            <NavLink
                                to={
                                    path === "/profile"
                                        ? `/profile/${currentUser?._id}`
                                        : path
                                }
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

                        {authToken ? (
                            <div
                                className="border-t flex items-center p-3 transition-all h-[50px] hover:text-blue-700 cursor-pointer gap-x-4"
                                onClick={handleLogOut}
                            >
                                <CiLogin size="25px" className="rotate-180" />
                                Sign Out
                            </div>
                        ) : (
                            <Link to="/authentication">
                                <div className="border-t flex items-center p-3 transition-all h-[50px] hover:text-blue-700 cursor-pointer gap-x-4">
                                    <CiLogin size="25px" />
                                    Sign In
                                </div>
                            </Link>
                        )}
                    </ul>
                </div>
            </div>
        </>
    );
};
