import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useUserAuthContext } from "../utils";
import { useEffect } from "react";

const AuthorizeRoute = ({
    children,
    pathToNavigateIfNotAuthorized,
    allowedRoles = ["mentor", "admin"],
}) => {
    const { currentUser } = useUserAuthContext();

    useEffect(() => {
        if (!allowedRoles.includes(currentUser?.role)) {
            toast.warning("You do not have permission to access this feature.", {
                theme: "dark",
            });
        }
    }, [allowedRoles, currentUser?.role]);

    if (allowedRoles.includes(currentUser?.role)) {
        return children;
    }

    return <Navigate to={pathToNavigateIfNotAuthorized} />;
};

export default AuthorizeRoute;
