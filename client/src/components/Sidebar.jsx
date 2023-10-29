/* eslint-disable react/prop-types */
import { MoreVertical, ChevronLast, ChevronFirst } from "lucide-react";
import { useContext, createContext, useState } from "react";
import { NavLink } from "react-router-dom";

const SidebarContext = createContext();

export const Sidebar = ({ children }) => {
    const [expanded, setExpanded] = useState(false);

    const handleSidebarExansion = () => {
        if (window.screen.width >= 1100) {
            setExpanded((curr) => !curr);
        }
    };

    return (
        <aside
            className={`h-screen  ${
                expanded ? "w-72" : "w-[90px]"
            } transition-all`}
        >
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
                            {expanded ? <ChevronFirst /> : <ChevronLast />}
                        </button>
                    )}
                </div>

                <SidebarContext.Provider value={{ expanded }}>
                    <ul className="flex-1 px-3 gap-y-4 transition-all xl:mt-6">
                        {children}
                    </ul>
                </SidebarContext.Provider>

                <div className="border-t flex p-3">
                    <img
                        src="https://ui-avatars.com/api/?background=c7d2fe&color=3730a3&bold=true"
                        alt=""
                        className="w-10 h-10 rounded-md"
                    />
                    <div
                        className={`
                            flex justify-between items-center
                            overflow-hidden transition-all ${
                                expanded ? "w-full ml-3" : "w-0"
                            }
                        `}
                    >
                        <div className="leading-4">
                            <h4 className="font-semibold">John Doe</h4>
                            <span className="text-xs text-gray-600">
                                johndoe@gmail.com
                            </span>
                        </div>
                        <MoreVertical size={20} />
                    </div>
                </div>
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

                    ${!expanded && "justify-center"}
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
                        <div className="absolute left-full rounded-md px-2 py-1 ml-6 bg-blue-100 text-blue-800 text-sm invisible -translate-x-3 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 ">
                            {text}
                        </div>
                    )}
                </li>
            )}
        </NavLink>
    );
};
