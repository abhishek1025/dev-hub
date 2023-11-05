import React from "react";
import ReactDOM from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import { QueryClient, QueryClientProvider } from "react-query";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { UserAuthContextProvider } from "./contexts/UserAuthContext.jsx";
import { ErrorPage } from "@pages";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
    // <ErrorBoundary FallbackComponent={ErrorPage}>
    <BrowserRouter>
        <UserAuthContextProvider>
            <QueryClientProvider client={queryClient}>
                <React.StrictMode>
                    <App />
                </React.StrictMode>
            </QueryClientProvider>
        </UserAuthContextProvider>
    </BrowserRouter>
    // </ErrorBoundary>
);
