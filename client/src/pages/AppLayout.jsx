import Header from "components/Header";
import { Sidebar, SidebarItem } from "components/Sidebar";
import { v4 as uuidv4 } from "uuid";
import { Outlet } from "react-router-dom";
import { SIDEBAR_LINKS } from "../constants/constants";
import BottomNavBar from "../components/BottomNavBar";

const AppLayout = () => {
    const mobileView = window.screen.width < 768;

    return (
        <div className="flex">
            {/* Sidebar */}

            {!mobileView && (
                <Sidebar>
                    {SIDEBAR_LINKS.map((sidebarItem) => (
                        <SidebarItem key={uuidv4()} sidebarItem={sidebarItem} />
                    ))}
                </Sidebar>
            )}

            {/* Body */}
            <div className="flex-1">
                {/* Header */}
                <Header />

                <div className="px-3 md:px-8">
                    <Outlet />
                </div>

                {mobileView && <BottomNavBar />}
            </div>
        </div>
    );
};

export default AppLayout;
