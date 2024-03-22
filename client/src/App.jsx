import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    AskQuestion,
    AuthenticationPage,
    DeveloperDirectory,
    EditProfilePage,
    EmailVerificationPage,
    Events,
    ForgotPasswordPage,
    HomePage,
    Jobs,
    PageNotFound,
    PostDetails,
    PostForm,
    Posts,
    QuestionSummary,
    SavedQsCollection,
    UserOnboarding,
    UserProfile,
} from "./pages";

import { AppLayout, AuthorizeRoute, EventForm, ProtectedRoutes } from "./components";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useUserAuthContext } from "./utils";

function App() {
    const { currentUser } = useUserAuthContext();

    return (
        <>
            <ToastContainer position="bottom-right" />
            <Routes>
                <Route path="authentication" element={<AuthenticationPage />} />
                <Route path="verification" element={<EmailVerificationPage />} />
                <Route path="forgot-password" element={<ForgotPasswordPage />} />

                <Route element={<ProtectedRoutes />}>
                    <Route path="onboarding" element={<UserOnboarding />} />
                </Route>

                <Route path="/" element={<AppLayout />}>
                    {/* Public routes */}
                    <Route index element={<HomePage />} />
                    <Route path="questions/:questionID" element={<QuestionSummary />} />
                    <Route path="jobs" element={<Jobs />} />

                    <Route path="community" element={<DeveloperDirectory />} />

                    {/* Private Routes */}
                    <Route element={<ProtectedRoutes />}>
                        <Route path="onboarding" element={<UserOnboarding />} />

                        <Route path="profile/:userID" element={<UserProfile />} />
                        <Route
                            path="profile/:userID/question/:questionID"
                            element={<QuestionSummary />}
                        />
                        <Route
                            path="edit-profile/:userID"
                            element={<EditProfilePage />}
                        />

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

                        <Route path="saved-questions" element={<SavedQsCollection />} />
                        <Route
                            path="saved-questions/:questionID"
                            element={<QuestionSummary />}
                        />

                        <Route path="/posts">
                            <Route index element={<Posts />} />
                            <Route
                                path="new"
                                element={
                                    <AuthorizeRoute pathToNavigateIfNotAuthorized="/posts">
                                        <PostForm />
                                    </AuthorizeRoute>
                                }
                            />
                            <Route
                                path=":postID"
                                element={
                                    <AuthorizeRoute
                                        pathToNavigateIfNotAuthorized={`/profile/${currentUser?._id}?tab=Posts`}
                                    >
                                        <PostDetails />
                                    </AuthorizeRoute>
                                }
                            />
                        </Route>
                    </Route>
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Routes>
        </>
    );
}

export default App;
