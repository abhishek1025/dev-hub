import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getAuthTokenFromCookie, getRoleFromCookie } from "../../utils";

const ProtectAuthenticationRoutes = () => {
    const authTokenFromCookie = getAuthTokenFromCookie();

    const role = getRoleFromCookie();

    return !authTokenFromCookie ? (
        <Outlet />
    ) : (
        <Navigate to={role === "admin" ? "/dashboard" : "/"} />
    );
};

export default ProtectAuthenticationRoutes;
