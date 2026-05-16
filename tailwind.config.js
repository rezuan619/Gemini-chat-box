/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        obsidian: "#0A0A0F",
        surface: "rgba(255, 255, 255, 0.06)",
        "surface-hover": "rgba(255, 255, 255, 0.10)",
        "text-primary": "#F0F0F5",
        "text-secondary": "rgba(255, 255, 255, 0.5)",
        "text-tertiary": "rgba(255, 255, 255, 0.35)",
        "accent-orange": "#FF7B00",
        "accent-light": "#FF9D4D",
        "accent-glow": "rgba(255, 123, 0, 0.15)",
        "bot-message": "rgba(255, 123, 0, 0.06)",
        "user-message": "rgba(255, 255, 255, 0.1)",
        "border-subtle": "rgba(255, 255, 255, 0.08)",
        "border-light": "rgba(255, 255, 255, 0.12)",
        "sidebar-bg": "#0D0D14",
        success: "#10B981",
        error: "#EF4444",
        "error-glow": "rgba(239, 68, 68, 0.2)",
        "code-bg": "rgba(255, 123, 0, 0.08)",
        "code-header": "rgba(255, 123, 0, 0.15)",
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        panel: "0 8px 32px rgba(0, 0, 0, 0.3)",
        "glow-accent": "0 0 20px rgba(255, 123, 0, 0.15), 0 0 60px rgba(255, 123, 0, 0.05)",
        "glow-error": "0 0 20px rgba(239, 68, 68, 0.2)",
        "glow-success": "0 0 12px rgba(16, 185, 129, 0.3)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        breathe: {
          "0%, 100%": {
            boxShadow: "0 0 0 3px rgba(255, 123, 0, 0.05), 0 4px 24px rgba(0, 0, 0, 0.2)",
          },
          "50%": {
            boxShadow: "0 0 0 3px rgba(255, 123, 0, 0.12), 0 4px 24px rgba(0, 0, 0, 0.2)",
          },
        },
        blink: {
          "0%, 50%": { opacity: "1" },
          "51%, 100%": { opacity: "0" },
        },
        "blur-to-focus": {
          from: { filter: "blur(10px)", opacity: "0" },
          to: { filter: "blur(0px)", opacity: "1" },
        },
        ticker: {
          "0%": { transform: "translate3d(0, 0, 0)" },
          "100%": { transform: "translate3d(-100%, 0, 0)" },
        },
        "rotate-gradient": {
          "0%": { "--gradient-angle": "0deg" },
          "100%": { "--gradient-angle": "360deg" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        breathe: "breathe 3s ease-in-out infinite",
        blink: "blink 1s step-end infinite",
        "blur-to-focus": "blur-to-focus 1s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        ticker: "ticker 15s infinite linear",
        "rotate-gradient": "rotate-gradient 3s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
