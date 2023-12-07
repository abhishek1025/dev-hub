/* eslint-disable react/prop-types */
import { createContext, useEffect, useState } from "react";
import { getAuthTokenFromCookie } from "../utils/handleCookies";
import { getRequest } from "../utils/api";
import { Alert } from "@material-tailwind/react";

export const UserAuthContext = createContext({
    currentUser: {},
    setCurrentUser: () => null,
    authToken: "",
    setAuthToken: () => null,
});

export const UserAuthContextProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [authToken, setAuthToken] = useState(null);

    useEffect(() => {
        const authTokenFromCookie = getAuthTokenFromCookie();

        if (!authTokenFromCookie) {
            setCurrentUser(null);
            return;
        }

        setAuthToken(authTokenFromCookie);

        const fetchUserData = async () => {
            const res = await fetch("/api/users/me", {
                headers: {
                    Authorization: `Bearer ${authTokenFromCookie}`,
                },
            });

            if (res.ok) {
                const resData = await res.json();
                setCurrentUser(resData.data);
            }
        };

        fetchUserData();
    }, [authToken]);

    const value = { currentUser, setCurrentUser, authToken, setAuthToken };

    return <UserAuthContext.Provider value={value}>{children}</UserAuthContext.Provider>;
};
