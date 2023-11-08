import React from "react";
import ReactDOM from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import { QueryClient, QueryClientProvider } from "react-query";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { UserAuthContextProvider } from "./contexts/UserAuthContext.jsx";
import { ErrorPage } from "@pages";

import { ReactQueryDevtools } from "react-query/devtools";

export const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
    // <ErrorBoundary FallbackComponent={ErrorPage}>
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
            <UserAuthContextProvider>
                <React.StrictMode>
                    <App />
                </React.StrictMode>
                <ReactQueryDevtools initialOpen={false} position="bottom-right" />
            </UserAuthContextProvider>
        </BrowserRouter>
    </QueryClientProvider>
    // </ErrorBoundary>
);
