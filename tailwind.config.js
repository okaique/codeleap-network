/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["'Space Grotesk'", "Inter", "system-ui", "sans-serif"],
            },
            colors: {
                surface: "#ffffff",
                page: "#f5f7fb",
                primary: {
                    DEFAULT: "#0ea5e9",
                    strong: "#0284c7",
                    foreground: "#0b1220",
                },
            },
            boxShadow: {
                soft: "0 6px 24px rgba(15,23,42,0.08)",
                elevated: "0 18px 50px rgba(15,23,42,0.12)",
            },
            borderRadius: {
                sm: "12px",
                md: "16px",
            },
        },
    },
    plugins: [],
};
