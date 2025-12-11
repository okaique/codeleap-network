import type { ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { FeedPage } from "../pages/FeedPage";
import { PostDetailPage } from "../pages/PostDetailPage";
import { SignUpPage } from "../pages/SignUpPage";

const RequireAuth = ({ children }: { children: ReactElement }) => {
    const { username } = useAuth();
    if (!username) {
        return <Navigate to="/signup" replace />;
    }
    return children;
};

const RedirectIfAuthenticated = ({ children }: { children: ReactElement }) => {
    const { username } = useAuth();
    if (username) {
        return <Navigate to="/feed" replace />;
    }
    return children;
};

const HomeRedirect = () => {
    const { username } = useAuth();
    if (username) {
        return <Navigate to="/feed" replace />;
    }
    return <Navigate to="/signup" replace />;
};

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route
                path="/signup"
                element={
                    <RedirectIfAuthenticated>
                        <SignUpPage />
                    </RedirectIfAuthenticated>
                }
            />
            <Route
                path="/feed"
                element={
                    <RequireAuth>
                        <FeedPage />
                    </RequireAuth>
                }
            />
            <Route
                path="/post/:id"
                element={
                    <RequireAuth>
                        <PostDetailPage />
                    </RequireAuth>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
