import Home from "pages/Home";
import AuthenticationPage from "pages/authentication-page/AuthenticationPage";
import { Route, Routes } from "react-router-dom";
import "./App.scss";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="authentication" element={<AuthenticationPage />} />
        </Routes>
    );
}

export default App;
