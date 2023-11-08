import { v4 as uuid4 } from "uuid";
import { NavLink } from "react-router-dom";
import { SIDEBAR_LINKS } from "../constants/SidebarLinks";

const BottomNavBar = () => {
    return (
        <div className="fixed -bottom-1 left-0 bg-white w-full z-50">
            <ul className="flex justify-between px-3 py-4">
                {SIDEBAR_LINKS.slice(0, 5).map(({ icon, path }) => (
                    <NavLink to={path} key={uuid4()}>
                        {({ isActive }) => (
                            <li
                                className={`
                                            relative flex items-center py-2 px-3 rounded-md cursor-pointer
                                            transition-colors group
                                            ${
                                                isActive
                                                    ? "bg-gradient-to-tr from-blue-200 to-blue-100 text-blue-800"
                                                    : "hover:bg-blue-50 text-gray-600"
                                            }
                                        `}
                            >
                                {icon}
                            </li>
                        )}
                    </NavLink>
                ))}
            </ul>
        </div>
    );
};

export default BottomNavBar;
