import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { UserAuthContextProvider } from "./contexts/UserAuthContext.jsx";
import { QueryClient, QueryClientProvider } from "react-query";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
    <BrowserRouter>
        <UserAuthContextProvider>
            <QueryClientProvider client={queryClient}>
                <React.StrictMode>
                    <App />
                </React.StrictMode>
            </QueryClientProvider>
        </UserAuthContextProvider>
    </BrowserRouter>
);
