export const getAuthTokenFromCookie = () => {
    const cookies = document.cookie.split("; ");
    const authToken = cookies.find((cookie) => {
        return cookie.split("=")[0] === "authToken";
    });


    if (authToken) return authToken.split("=")[1];

    return null;
};
