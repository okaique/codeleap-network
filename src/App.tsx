import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";

function App() {
    return (
        <BrowserRouter>
            <a className="skip-link" href="#main-content">
                Skip to main content
            </a>
            <AppRoutes />
        </BrowserRouter>
    );
}

export default App;
