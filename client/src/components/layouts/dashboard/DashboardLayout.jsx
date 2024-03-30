import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { v4 as uuid } from "uuid";
import { DASHBOARD_SIDEBAR_LINKS } from "../../../constants";
import { getRequest, removeCookie, useUserAuthContext } from "../../../utils";
import { Sidebar, SidebarItem } from "../Sidebar";
import DashboardHeader from "./DashboardHeader";

const DashboardLayout = () => {
    const navigate = useNavigate();
    const { setAuthToken, setCurrentUser, currentUser } = useUserAuthContext();

    const mobileView = window.screen.width < 768;

    const location = useLocation();

    const logout = async () => {
        await getRequest({ endpoint: "/auth/logout" });

        setAuthToken(null);
        setCurrentUser(null);
        removeCookie();

        navigate("/authentication");
    };

    return (
        <div className="h-screen w-screen overflow-hidden flex flex-row">
            {/* Sidebar */}

            <Sidebar logout={logout}>
                {DASHBOARD_SIDEBAR_LINKS.map((sidebarItem) => {
                    
                    if (sidebarItem.path === "/profile" && !currentUser) {
                        return null;
                    }

                    return (
                        <SidebarItem
                            key={uuid()}
                            sidebarItem={sidebarItem}
                            currentUser={currentUser}
                        />
                    );
                })}
            </Sidebar>

            {/* Body */}
            <div className="flex flex-col flex-1">
                {/* Header */}
                <DashboardHeader logout={logout} />

                <div
                    className={`md:px-8 bg-gray-100 h-[100%] flex-1 min-h-0 overflow-auto ${
                        location.pathname === "/" ? "md:pb-0" : "pb-[120px] md:pb-8"
                    }
                    ${location.pathname === "/" && mobileView ? "px-0 pt-0" : "px-3 pt-5"}
                    `}
                >
                    <Outlet />
                </div>
            </div>
        </div>
    );
};
export default DashboardLayout;
