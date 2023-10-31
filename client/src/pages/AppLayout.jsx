import Header from "components/Header";
import { Sidebar, SidebarItem } from "components/Sidebar";
import { v4 as uuidv4 } from "uuid";
import { Outlet } from "react-router-dom";
import { SIDEBAR_LINKS } from "../constants/SidebarLinks";
import BottomNavBar from "components/BottomNavBar";

const AppLayout = () => {
    const mobileView = window.screen.width < 768;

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

                <div className="px-3 md:px-8 pt-5 bg-gray-100 h-[100%] flex-1 p-4 min-h-0 overflow-auto pb-[120px] md:pb-10">
                    <Outlet />
                </div>

                {mobileView && <BottomNavBar />}
            </div>
        </div>
    );
};

export default AppLayout;
