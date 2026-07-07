/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#5B57F2", dark: "#453FE0", light: "#EEEDFE" },
        ink: "#1A1B25",
        muted: "#5F6368",
        muted2: "#8A8D94",
        bgsoft: "#F7F7FB",
        bgsoft2: "#F1F0FB",
        border: "#E7E7EE",
        borderstrong: "#D6D6E4",
        green: { DEFAULT: "#1A9E63", bg: "#E6F7EE" },
        amber: { DEFAULT: "#E8930C", bg: "#FEF3E2" },
        red: { DEFAULT: "#E23744", bg: "#FDECEE" },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Inter Tight", "sans-serif"],
      },
      borderRadius: { xl2: "20px" },
      boxShadow: {
        xs: "0 1px 2px rgba(20,20,43,0.05)",
        sm2: "0 2px 8px rgba(20,20,43,0.06)",
        md2: "0 8px 24px rgba(20,20,43,0.10)",
        lg2: "0 20px 50px rgba(20,20,43,0.16)",
      },
    },
  },
  plugins: [],
};
