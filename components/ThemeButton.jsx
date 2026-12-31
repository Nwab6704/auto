"use client";
export default function ThemeButton() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("fbpa:theme", dark ? "dark" : "light"); } catch {}
  };
  return (
    <button type="button" onClick={toggle} aria-label="Toggle dark mode" className="btn-ghost !px-2.5 !py-1.5">
      <span className="dark:hidden">🌙</span><span className="hidden dark:inline">☀️</span>
    </button>
  );
}
