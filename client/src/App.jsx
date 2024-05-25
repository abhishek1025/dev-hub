import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    AskQuestion,
    AuthenticationPage,
    ChangePasswordPage,
    DeveloperDirectory,
    EmailVerificationPage,
    ForgotPasswordPage,
    GlobalSearchPage,
    HomePage,
    Jobs,
    PageNotFound,
    QuestionSummary,
    UserOnboarding,
} from "./pages";

import {
    AppLayout,
    AuthorizeRoute,
    InitialAppLoader,
    ProtectAuthenticationRoutes,
    ProtectedRoutes,
} from "./components";

import {
    AdminDashboardRoutes,
    BookmarkRoutes,
    EventRoutes,
    PostRoutes,
    ProfileRoutes,
} from "./routes";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useUserAuthContext } from "./utils";

function App() {
    const { currentUser, isLoading } = useUserAuthContext();

    if (isLoading) {
        return <InitialAppLoader />;
    }

    return (
        <>
            <ToastContainer position="bottom-right" />

            <Routes>
                <Route element={<ProtectAuthenticationRoutes />}>
                    <Route path="authentication" element={<AuthenticationPage />} />
                    <Route path="verification" element={<EmailVerificationPage />} />
                    <Route path="forgot-password" element={<ForgotPasswordPage />} />
                </Route>

                <Route element={<ProtectedRoutes />}>
                    <Route path="onboarding" element={<UserOnboarding />} />
                </Route>

                <Route
                    path="/"
                    element={
                        <AuthorizeRoute
                            notAllowedRoles={["admin"]}
                            pathToNavigateIfNotAuthorized="/dashboard"
                            message="User and Mentor can only access these routes."
                        >
                            <AppLayout />
                        </AuthorizeRoute>
                    }
                >
                    {/* Public routes */}
                    <Route index element={<HomePage />} />
                    <Route path="questions/:questionID" element={<QuestionSummary />} />
                    <Route path="jobs" element={<Jobs />} />
                    <Route path="community" element={<DeveloperDirectory />} />
                    <Route path="search" element={<GlobalSearchPage />} />

                    {/* Private Routes */}
                    <Route element={<ProtectedRoutes />}>
                        <Route path="change-password" element={<ChangePasswordPage />} />
                        <Route path="ask-question" element={<AskQuestion />} />

                        <Route path="profile/*" element={<ProfileRoutes />} />

                        <Route
                            path="events/*"
                            element={<EventRoutes currentUser={currentUser} />}
                        />

                        <Route path="bookmarks/*" element={<BookmarkRoutes />} />

                        <Route path="posts/*" element={<PostRoutes />} />
                    </Route>
                </Route>

                <Route element={<ProtectedRoutes />}>
                    <Route path="/dashboard/*" element={<AdminDashboardRoutes />} />
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Routes>
        </>
    );
}

export default App;
