import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type AuthContextValue = {
    username: string | null;
    login: (nextUsername: string) => void;
    logout: () => void;
};

const STORAGE_KEY = "codeleap:username";
const EXPIRY_MS = 1000 * 60 * 60 * 24 * 7;

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const getStoredUsername = () => {
    if (typeof window === "undefined") return null;
    try {
        const storedValue = window.localStorage.getItem(STORAGE_KEY);
        if (!storedValue) return null;
        try {
            const parsed = JSON.parse(storedValue);
            if (typeof parsed?.username === "string") {
                const expired = parsed.expiresAt && Date.now() > Number(parsed.expiresAt);
                if (expired) {
                    window.localStorage.removeItem(STORAGE_KEY);
                    return null;
                }
                return parsed.username.trim();
            }
        } catch {
            return storedValue.trim();
        }
    } catch (error) {
        console.error("Failed to read stored username", error);
        return null;
    }
};

type AuthProviderProps = {
    children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
    const [username, setUsername] = useState<string | null>(() => getStoredUsername());

    useEffect(() => {
        if (typeof window === "undefined") return;
        try {
            if (username) {
                window.localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify({ username, expiresAt: Date.now() + EXPIRY_MS }),
                );
            } else {
                window.localStorage.removeItem(STORAGE_KEY);
            }
        } catch (error) {
            console.error("Failed to persist username", error);
        }
    }, [username]);

    const login = (nextUsername: string) => {
        setUsername(nextUsername.trim());
    };

    const logout = () => {
        setUsername(null);
    };

    const value = useMemo(
        () => ({
            username,
            login,
            logout,
        }),
        [username],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
