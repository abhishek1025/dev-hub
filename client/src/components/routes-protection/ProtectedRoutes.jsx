import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { toast } from "react-toastify";
import { getAuthTokenFromCookie } from "../../utils";

const ProtectedRoutes = () => {
    const authTokenFromCookie = getAuthTokenFromCookie();

    useEffect(() => {
        if (!authTokenFromCookie) {
            toast.warning("You need to login to access this page.", {
                theme: "dark",
            });
        }
    }, [authTokenFromCookie]);

    return authTokenFromCookie ? <Outlet /> : <Navigate to="/authentication" />;
};

export default ProtectedRoutes;
