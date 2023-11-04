import AuthenticationPage from "pages/authentication-page/AuthenticationPage";
import { Route, Routes } from "react-router-dom";
import "./App.scss";
import EmailVerificationPage from "pages/EmailVerificationPage";
import ForgotPasswordPage from "pages/ForgotPasswordPage";
import AppLayout from "pages/AppLayout";
import Jobs from "pages/Jobs";
import Collections from "pages/Collections";
import HomePage from "pages/HomePage";
import AskQuestion from "./pages/AskQuestion";
import QuestionSummary from "./pages/QuestionSummary";

function App() {

    return (
        <Routes>
            <Route path="authentication" element={<AuthenticationPage />} />
            <Route path="verification" element={<EmailVerificationPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/" element={<AppLayout />}>
                <Route path="questions/:questionID" element={<QuestionSummary />} />
                <Route index element={<HomePage />} />
                <Route path="jobs" element={<Jobs />} />
                <Route path="collections" element={<Collections />} />
                <Route path="ask-question" element={<AskQuestion />} />
            </Route>
        </Routes>
    );
}

export default App;
