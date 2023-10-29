import Header from "components/Header";
import { Sidebar, SidebarItem } from "components/Sidebar";
import { BiHomeAlt2 } from "react-icons/bi";
import { BsBookmarkCheck, BsQuestionSquare } from "react-icons/bs";
import { RiCommunityLine } from "react-icons/ri";
import { TfiBag } from "react-icons/tfi";
import { v4 as uuidv4 } from "uuid";
import { Outlet } from "react-router-dom";

const AppLayout = () => {
    const SIDEBAR_LINKS = [
        {
            text: "Home",
            icon: <BiHomeAlt2 size={"25px"} />,
            path: "/",
        },
        {
            text: "Community",
            icon: <RiCommunityLine size={"25px"} />,
            path: "/community",
        },
        {
            text: "Collections",
            icon: <BsBookmarkCheck size={"25px"} />,
            path: "/collections",
        },
        {
            text: "Jobs",
            icon: <TfiBag size={"25px"} />,
            path: "/jobs",
        },
        {
            text: "Ask a Question",
            icon: <BsQuestionSquare size={"25px"} />,
            path: "ask-question",
        },
    ];

    return (
        <div>
            <div className="flex">
                {/* Sidebar */}
                <Sidebar>
                    {SIDEBAR_LINKS.map((sidebarItem) => (
                        <SidebarItem key={uuidv4()} sidebarItem={sidebarItem} />
                    ))}
                </Sidebar>

                {/* Body */}
                <div className="flex-1">
                    {/* Header */}
                    <Header />

                    <div className="px-8">
                        <Outlet />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AppLayout;
