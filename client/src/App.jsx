import Home from "pages/Home";
import AuthenticationPage from "pages/authentication-page/AuthenticationPage";
import { Route, Routes } from "react-router-dom";
import "./App.scss";
import EmailVerificationPage from "./pages/EmailVerificationPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="authentication" element={<AuthenticationPage />} />
            <Route path="verification" element={<EmailVerificationPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
        </Routes>
    );
}

export default App;
