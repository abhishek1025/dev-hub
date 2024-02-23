import { BiHomeAlt2 } from "react-icons/bi";
import { BsBookmarkCheck, BsQuestionSquare } from "react-icons/bs";
import { FiUser } from "react-icons/fi";
import { RiCommunityLine } from "react-icons/ri";
import { TfiBag } from "react-icons/tfi";

const SIDEBAR_LINKS = [
    {
        text: "Home",
        icon: <BiHomeAlt2 size="25px" />,
        path: "/",
        showIfLoggedIn: false,
    },
    {
        text: "Profile",
        icon: <FiUser size="25px" />,
        path: "/profile",
        showIfLoggedIn: true,
    },
    {
        text: "Community",
        icon: <RiCommunityLine size="25px" />,
        path: "/community",
        showIfLoggedIn: false,
    },
    {
        text: "Collections",
        icon: <BsBookmarkCheck size="25px" />,
        path: "/saved-questions",
        showIfLoggedIn: true,
    },
    {
        text: "Jobs",
        icon: <TfiBag size="25px" />,
        path: "/jobs",
    },
    {
        text: "Ask a Question",
        icon: <BsQuestionSquare size="25px" />,
        path: "ask-question",
    },
];

export default SIDEBAR_LINKS;
