import React from "react";
import ReactDOM from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import { QueryClient, QueryClientProvider } from "react-query";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { UserAuthContextProvider } from "./contexts/UserAuthContext.jsx";
import { ErrorPage } from "@pages";

import { ReactQueryDevtools } from "react-query/devtools";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
    // <ErrorBoundary FallbackComponent={ErrorPage}>
    <BrowserRouter>
        <UserAuthContextProvider>
            <QueryClientProvider client={queryClient}>
                <React.StrictMode>
                    <App />
                </React.StrictMode>
                <ReactQueryDevtools initialOpen={false} position="bottom-right" />
            </QueryClientProvider>
        </UserAuthContextProvider>
    </BrowserRouter>
    // </ErrorBoundary>
);
