import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getRoleFromCookie, showNotification } from "../../utils";

const AuthorizeRoute = ({
    children,
    pathToNavigateIfNotAuthorized,
    notAllowedRoles = ["admin"],
    message = "You do not have permission to access this feature.",
}) => {
    const role = getRoleFromCookie();

    useEffect(() => {
        if (notAllowedRoles.includes(role)) {

            showNotification({
                message,
                icon: "warning",
                title: "Warning!!",
            });

            // toast.warning(message, {
            //     theme: "dark",
            // });
        }
    }, [notAllowedRoles, role, message]);

    if (notAllowedRoles.includes(role)) {
        return <Navigate to={pathToNavigateIfNotAuthorized} />;
    }

    return children;
};

export default AuthorizeRoute;
