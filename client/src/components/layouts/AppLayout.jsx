import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import { Header, MobileBottomNav, Sidebar, SidebarItem } from "../../components";
import { SIDEBAR_LINKS } from "../../constants";
import { getRequest, removeCookie, useUserAuthContext } from "../../utils";

const AppLayout = () => {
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

            {!mobileView && (
                <Sidebar logout={logout}>
                    {SIDEBAR_LINKS.map((sidebarItem) => {
                        
                        if (sidebarItem.path === "/profile" && !currentUser) {
                            return null;
                        }

                        return (
                            <SidebarItem
                                key={uuidv4()}
                                sidebarItem={sidebarItem}
                                currentUser={currentUser}
                            />
                        );
                    })}
                </Sidebar>
            )}

            {/* Body */}
            <div className="flex flex-col flex-1">
                {/* Header */}
                <Header logout={logout} />

                <div
                    className={`md:px-8 bg-gray-100 h-[100%] flex-1 min-h-0 overflow-auto ${
                        location.pathname === "/" ? "md:pb-0" : "pb-[120px] md:pb-8"
                    }
                    ${location.pathname === "/" && mobileView ? "px-0 pt-0" : "px-3 pt-5"}
                    `}
                >
                    <Outlet />
                </div>

                {mobileView && <MobileBottomNav />}
            </div>
        </div>
    );
};

export default AppLayout;
