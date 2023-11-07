import { v4 as uuidv4 } from "uuid";
import { Outlet, useLocation } from "react-router-dom";
import { SIDEBAR_LINKS } from "../constants/SidebarLinks";

import { Sidebar, SidebarItem, BottomNavBar, Header } from "@components";

const AppLayout = () => {
    const mobileView = window.screen.width < 768;

    const location = useLocation();

    return (
        <div className="h-screen w-screen overflow-hidden flex flex-row">
            {/* Sidebar */}

            {!mobileView && (
                <Sidebar>
                    {SIDEBAR_LINKS.map((sidebarItem) => (
                        <SidebarItem key={uuidv4()} sidebarItem={sidebarItem} />
                    ))}
                </Sidebar>
            )}

            {/* Body */}
            <div className="flex flex-col flex-1">
                {/* Header */}
                <Header />

                <div
                    className={`md:px-8 bg-gray-100 h-[100%] flex-1 min-h-0 overflow-auto ${
                        location.pathname === "/" ? "md:pb-0" : "pb-[120px] md:pb-8"
                    }
                    ${location.pathname === "/" && mobileView ? "px-0 pt-0" : "px-3 pt-5"}
                    `}
                >
                    <Outlet />
                </div>

                {mobileView && <BottomNavBar />}
            </div>
        </div>
    );
};

export default AppLayout;
