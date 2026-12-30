import { useTheme } from "../hooks/useTheme";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button className="secondary" onClick={toggleTheme}>
      {theme === "dark" ? "Tema de día" : "Tema de noche"}
    </button>
  );
}
