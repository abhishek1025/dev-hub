import { Route, Routes } from "react-router-dom";
import "./App.scss";
import AuthenticationPage from "./pages/AuthenticationPage/AuthenticationPage";
import Home from "./Home";

function App() {
    return (
        <Routes>
            <Route path="authentication" element={<AuthenticationPage />} />
            <Route path="/" element={<Home />} />
        </Routes>
    );
}

export default App;
