import { Route, Routes } from "react-router-dom";
import "./App.scss";

// Lazy-loaded pages
// const AskQuestion = React.lazy(() => import("./pages/question/AskQuestion"));
// const AuthenticationPage = React.lazy(() => import("./pages/auth/AuthenticationPage"));
// const ChangePasswordPage = React.lazy(() => import("./pages/auth/ChangePasswordPage"));
// const DeveloperDirectory = React.lazy(() => import("./pages/user/DeveloperDirectory"));
// const EmailVerificationPage = React.lazy(() =>
//     import("./pages/auth/EmailVerificationPage")
// );
// const ForgotPasswordPage = React.lazy(() => import("./pages/auth/ForgotPasswordPage"));
// const Jobs = React.lazy(() => import("./pages/Jobs"));
// const QuestionSummary = React.lazy(() => import("./pages/question/QuestionSummary"));
// const UserOnboarding = React.lazy(() => import("./pages/user/UserOnboarding"));

// Lazy-loaded components
// const AppLayout = React.lazy(() => import("./components/layouts/AppLayout"));
// const AuthorizeRoute = React.lazy(() =>
//     import("./components/routes-protection/AuthorizeRoute")
// );
// const ProtectedRoutes = React.lazy(() =>
//     import("./components/routes-protection/ProtectedRoutes")
// );

// Lazy-loaded routes
// const AdminDashboardRoutes = React.lazy(() => import("./routes/AdminDashboardRoutes"));
// const BookmarkRoutes = React.lazy(() => import("./routes/BookmarkRoutes"));
// const EventRoutes = React.lazy(() => import("./routes/EventRoutes"));
// const PostRoutes = React.lazy(() => import("./routes/PostRoutes"));
// const ProfileRoutes = React.lazy(() => import("./routes/ProfileRoutes"));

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
    UserOnboarding
} from "./pages";

import {
    AppLayout,
    AuthorizeRoute,
    InitialAppLoader,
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
            {/* <Suspense
                fallback={
                    <div className="fixed h-full w-full bg-white flex items-center justify-center">
                        <InitialAppLoader />
                    </div>
                }
            > */}
            <Routes>
                <Route path="authentication" element={<AuthenticationPage />} />
                <Route path="verification" element={<EmailVerificationPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />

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
            {/* </Suspense> */}
        </>
    );
}

export default App;
