import React from "react";
import ReactDOM from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ErrorPage } from "./pages";

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { UserAuthContextProvider } from "./contexts/userAuthContext.jsx";

export const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
    // <ErrorBoundary FallbackComponent={ErrorPage}>
    <QueryClientProvider client={queryClient}>
        <UserAuthContextProvider>
            <BrowserRouter>
                <React.StrictMode>
                    <App />
                </React.StrictMode>
                <ReactQueryDevtools initialOpen={false} position="bottom-right" />
            </BrowserRouter>
        </UserAuthContextProvider>
    </QueryClientProvider>
    // </ErrorBoundary>
);
