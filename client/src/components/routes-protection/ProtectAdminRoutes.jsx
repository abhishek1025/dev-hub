import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { toast } from "react-toastify";
import { getRoleFromCookie, useUserAuthContext } from "../../utils";

const ProtectAdminRoutes = () => {
    const { authToken } = useUserAuthContext();
    const role = getRoleFromCookie();

    const isAdmin = role === "admin";

    useEffect(() => {
        if (!isAdmin) {
            toast.warning("You do not have permission to access this feature.", {
                theme: "dark",
            });
        }
    }, [authToken, isAdmin]);

    return getRoleFromCookie() === "admin" ? <Outlet /> : <Navigate to="/" />;
};

export default ProtectAdminRoutes;
