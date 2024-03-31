import { useNavigate } from "react-router-dom";
import useUserAuthContext from "./useUserAuthContext";
import { getRequest } from "../api";
import { removeCookie } from "../handleCookies";
import { toast } from "react-toastify";

const useHandleLogOut = () => {
    const { setAuthToken, setCurrentUser } = useUserAuthContext();
    const navigate = useNavigate();

    const handleLogOut = async () => {
        await getRequest({ endpoint: "/auth/logout" });

        setAuthToken(null);
        setCurrentUser(null);
        removeCookie();

        navigate("/authentication");

        toast.success("Log out successfully");
    };

    return handleLogOut;
};

export default useHandleLogOut;
