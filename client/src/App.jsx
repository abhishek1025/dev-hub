import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    Announcements,
    AskQuestion,
    AuthenticationPage,
    Bookmarks,
    ChangePasswordPage,
    Dashboard,
    DeveloperDirectory,
    EditProfilePage,
    EmailVerificationPage,
    ErrorLogs,
    Events,
    ForgotPasswordPage,
    GlobalSearchPage,
    HomePage,
    Jobs,
    PageNotFound,
    PostDetails,
    PostForm,
    Posts,
    QuestionSummary,
    UserOnboarding,
    UserProfile,
    Users,
} from "./pages";

import {
    AppLayout,
    AuthorizeRoute,
    DashboardLayout,
    EventForm,
    InitialAppLoader,
    ProtectedRoutes,
} from "./components";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AdminProfile from "./pages/dashboard/AdminProfile";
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
                <Route path="authentication" element={<AuthenticationPage />} />
                <Route path="verification" element={<EmailVerificationPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />

                <Route
                    path="/"
                    element={
                        <AuthorizeRoute
                            allowedRoles={["user", "mentor", undefined]}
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

                        <Route path="onboarding" element={<UserOnboarding />} />

                        <Route
                            path="edit-profile/:userID"
                            element={<EditProfilePage />}
                        />

                        <Route path="profile">
                            <Route path=":userID" element={<UserProfile />} />

                            <Route path=":userID/edit" element={<EditProfilePage />} />

                            <Route
                                path=":userID/questions/:questionID"
                                element={<QuestionSummary />}
                            />
                            <Route
                                path=":userID/posts/:postID"
                                element={<PostDetails />}
                            />
                        </Route>

                        <Route path="events">
                            <Route index element={<Events />} />
                            <Route
                                path="new"
                                element={
                                    <AuthorizeRoute pathToNavigateIfNotAuthorized="/events">
                                        <EventForm />
                                    </AuthorizeRoute>
                                }
                            />
                            <Route
                                path="edit/:eventID"
                                element={
                                    <AuthorizeRoute
                                        pathToNavigateIfNotAuthorized={`/profile/${currentUser?._id}?tab=Events`}
                                    >
                                        <EventForm />
                                    </AuthorizeRoute>
                                }
                            />
                        </Route>

                        <Route path="ask-question" element={<AskQuestion />} />

                        <Route path="bookmarks">
                            <Route index element={<Bookmarks />} />
                            <Route
                                path="questions/:questionID"
                                element={<QuestionSummary />}
                            />
                            <Route path="posts/:postID" element={<PostDetails />} />
                        </Route>

                        <Route path="/posts">
                            <Route index element={<Posts />} />
                            <Route path=":postID" element={<PostDetails />} />
                            <Route
                                path="new"
                                element={
                                    <AuthorizeRoute pathToNavigateIfNotAuthorized="/posts">
                                        <PostForm />
                                    </AuthorizeRoute>
                                }
                            />
                        </Route>
                    </Route>
                </Route>

                <Route element={<ProtectedRoutes />}>
                    <Route
                        path="/dashboard"
                        element={
                            <AuthorizeRoute
                                allowedRoles={["admin"]}
                                pathToNavigateIfNotAuthorized="/"
                            >
                                <DashboardLayout />
                            </AuthorizeRoute>
                        }
                    >
                        <Route index element={<Dashboard />} />
                        <Route path="change-password" element={<ChangePasswordPage />} />
                        <Route path="users" element={<Users />} />
                        <Route path="error-logs" element={<ErrorLogs />} />
                        <Route path="announcements" element={<Announcements />} />
                        <Route path="profile" element={<AdminProfile />} />
                    </Route>
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Routes>
        </>
    );
}

export default App;
