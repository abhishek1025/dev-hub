/* eslint-disable react/prop-types */
import { createContext, useEffect, useState } from "react";
import { getAuthTokenFromCookie } from "../utils/handleCookies";
import { getRequest } from "../utils/api";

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
            return;
        }

        setAuthToken(authTokenFromCookie);

        const fetchUserData = async () => {
            const res = await getRequest({
                endpoint: "/users/me",
            });

            if (res.ok) {
                setCurrentUser(res.data);
            }
        };

        fetchUserData();
    }, []);

    const value = { currentUser, setCurrentUser, authToken, setAuthToken };

    return (
        <UserAuthContext.Provider value={value}>
            {children}
        </UserAuthContext.Provider>
    );
};
