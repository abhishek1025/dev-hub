import AuthenticationPage from "@pages/authentication-page/AuthenticationPage";
import { Route, Routes } from "react-router-dom";
import "./App.scss";

import {
    EmailVerificationPage,
    ForgotPasswordPage,
    AppLayout,
    Jobs,
    SavedQsCollection,
    HomePage,
    AskQuestion,
    QuestionSummary,
    PageNotFound,
    UserOnboarding,
} from "@pages";

function App() {
    return (
        <Routes>
            <Route path="authentication" element={<AuthenticationPage />} />
            <Route path="verification" element={<EmailVerificationPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="onboarding" element={<UserOnboarding />} />
            <Route path="/" element={<AppLayout />}>
                <Route path="questions/:questionID" element={<QuestionSummary />} />
                <Route index element={<HomePage />} />
                <Route path="jobs" element={<Jobs />} />
                <Route path="saved-questions" element={<SavedQsCollection />} />
                <Route path="saved-questions/:questionID" element={<QuestionSummary />} />
                <Route path="ask-question" element={<AskQuestion />} />
            </Route>
            <Route path="/*" element={<PageNotFound />} />
        </Routes>
    );
}

export default App;
