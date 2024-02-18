/* eslint-disable react/prop-types */
import { Tooltip } from "@material-tailwind/react";
import { apiHandler, removeCookie } from "@utils";
import { useUserAuthContext } from "@utils/hooks";
import { createContext, useContext, useState } from "react";
import { CiLogin } from "react-icons/ci";
import { LuChevronFirst, LuChevronLast } from "react-icons/lu";
import { Link, NavLink, useNavigate } from "react-router-dom";

const SidebarContext = createContext();

export const Sidebar = ({ children }) => {
    const navigate = useNavigate();

    const [expanded, setExpanded] = useState(false);

    const { authToken, setAuthToken, setCurrentUser } = useUserAuthContext();

    const handleSidebarExansion = () => {
        if (window.screen.width >= 1100) {
            setExpanded((curr) => !curr);
        }
    };

    const logout = async () => {
        await apiHandler.getRequest({ endpoint: "/auth/logout" });

        setAuthToken(null);
        setCurrentUser(null);
        removeCookie();

        navigate("/authentication");
    };

    return (
        <aside className={`h-screen ${expanded ? "w-72" : "w-[90px]"} transition-all`}>
            <nav className="h-full flex flex-col bg-white border-r shadow-sm">
                <div
                    className={`p-4 pb-2 flex  items-center ${
                        expanded ? "justify-end" : "justify-center"
                    }`}
                >
                    {/* Logo */}
                    {/* <img
                        src="https://img.logoipsum.com/243.svg"
                        className={`overflow-hidden transition-all ${
                            expanded ? "w-32" : "w-0"
                        }`}
                        alt=""
                    /> */}

                    {/* <p
                        className={`text-xl overflow-hidden transition-all ${
                            expanded ? "w-32" : "w-0"
                        }`}
                    >
                        Dev
                        <span className="font-bold text-blue-500">Hub</span>
                    </p> */}

                    {window.screen.width >= 1100 && (
                        <button
                            onClick={handleSidebarExansion}
                            className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-100"
                        >
                            {expanded ? (
                                <LuChevronFirst size="25px" />
                            ) : (
                                <LuChevronLast size="25px" />
                            )}
                        </button>
                    )}
                </div>

                <SidebarContext.Provider value={{ expanded }}>
                    <ul className="flex-1 px-3 gap-y-4 transition-all xl:mt-6">
                        {children}
                    </ul>
                </SidebarContext.Provider>

                {authToken ? (
                    <Tooltip content="Sign Out">
                        <Link to="">
                            <div
                                className={`border-t flex items-center p-3 transition-all h-[50px] hover:text-blue-700 cursor-pointer ${
                                    expanded ? "" : "justify-center"
                                }`}
                                onClick={logout}
                            >
                                <CiLogin size="25px" className="rotate-180" />

                                <div
                                    className={`
                                flex justify-between items-center
                                overflow-hidden transition-all ${
                                    expanded ? "w-full ml-3" : "w-0 overflow-hidden"
                                }
                            `}
                                >
                                    Sign Out
                                </div>
                            </div>
                        </Link>
                    </Tooltip>
                ) : (
                    <Tooltip content="Sign In">
                        <Link to="/authentication">
                            <div
                                className={`border-t flex items-center p-3 transition-all h-[50px] hover:text-blue-700 cursor-pointer ${
                                    expanded ? "" : "justify-center"
                                }`}
                            >
                                <CiLogin size="25px" />

                                <div
                                    className={`
                                flex justify-between items-center
                                overflow-hidden transition-all ${
                                    expanded ? "w-full ml-3" : "w-0 overflow-hidden"
                                }
                            `}
                                >
                                    Sign In
                                </div>
                            </div>
                        </Link>
                    </Tooltip>
                )}
            </nav>
        </aside>
    );
};

export const SidebarItem = ({ sidebarItem }) => {
    const { icon, text, path } = sidebarItem;
    const { expanded } = useContext(SidebarContext);

    return (
        <NavLink to={path}>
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

                    ${!expanded ? "justify-center" : ""}
                `}
                >
                    {icon}
                    <span
                        className={`
                        overflow-hidden transition-all ${
                            expanded ? "w-full ml-3" : "w-0 m-0 h-0"
                        }`}
                    >
                        {text}
                    </span>

                    {!expanded && (
                        <div className="absolute z-50 left-full rounded-md px-2 py-1 ml-6 bg-blue-100 text-blue-800 text-sm invisible -translate-x-3 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 ">
                            {text}
                        </div>
                    )}
                </li>
            )}
        </NavLink>
    );
};
