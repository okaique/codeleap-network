import type { FormEvent } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

export function SignUpPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [username, setUsername] = useState("");

    const canSubmit = username.trim().length > 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!canSubmit) return;
        login(username);
        navigate("/feed");
    };

    return (
        <main className="page" id="main-content">
            <div className="page__content content-center">
                <header className="page__header">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Welcome to CodeLeap Network!
                    </h1>
                </header>

                <Card className="space-y-4 p-6">
                    <form className="space-y-4 flex flex-col" onSubmit={handleSubmit}>
                        <div className="space-y-2">
                            <label
                                className="text-base font-semibold text-slate-800"
                                htmlFor="username"
                            >
                                Please enter your username
                            </label>
                            <Input
                                id="username"
                                name="username"
                                type="text"
                                placeholder="johndoe"
                                value={username}
                                onChange={(event) => setUsername(event.target.value)}
                                autoComplete="username"
                            />
                        </div>

                        <Button className="w-fit self-end text-base" type="submit" disabled={!canSubmit}>
                            Enter
                        </Button>
                    </form>
                </Card>
            </div>
        </main>
    );
}
