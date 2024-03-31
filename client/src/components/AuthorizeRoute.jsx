import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useUserAuthContext } from "../utils";

const AuthorizeRoute = ({
    children,
    pathToNavigateIfNotAuthorized,
    allowedRoles = ["mentor", "admin"],
    message = "You do not have permission to access this feature.",
}) => {
    const { currentUser } = useUserAuthContext();

    useEffect(() => {
        if (!allowedRoles.includes(currentUser?.role)) {
            toast.warning(message, {
                theme: "dark",
            });
        }
    }, [allowedRoles, currentUser?.role, message]);

    if (allowedRoles.includes(currentUser?.role)) {
        return children;
    }

    return <Navigate to={pathToNavigateIfNotAuthorized} />;
};

export default AuthorizeRoute;
