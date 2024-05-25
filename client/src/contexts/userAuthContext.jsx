/* eslint-disable react/prop-types */
import { createContext, useEffect, useState } from "react";
import { getAuthTokenFromCookie, removeCookie } from "../utils";
import { useNavigate } from "react-router-dom";

export const UserAuthContext = createContext({
    currentUser: {},
    setCurrentUser: () => null,
    authToken: "",
    setAuthToken: () => null,
});

export const UserAuthContextProvider = ({ children }) => {
    const authTokenFromCookie = getAuthTokenFromCookie();

    const [currentUser, setCurrentUser] = useState(null);
    const [authToken, setAuthToken] = useState(authTokenFromCookie);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserInfo = async () => {
            if (!authToken) {
                return;
            }

            setIsLoading(true);

            const res = await fetch("/api/users/me", {
                headers: {
                    Authorization: `Bearer ${authToken}`,
                },
            });

            setIsLoading(false);

            const resMsg = await res.json();

            if (res.ok) {
                const _user = resMsg.data;

                if (_user.firstLogIn) {
                    navigate("/onboarding");
                }

                setCurrentUser(_user);
                return;
            }

            removeCookie();
            setCurrentUser(null);
        };

        fetchUserInfo();
    }, [authToken]);

    const value = { currentUser, setCurrentUser, authToken, setAuthToken, isLoading };

    return <UserAuthContext.Provider value={value}>{children}</UserAuthContext.Provider>;
};
