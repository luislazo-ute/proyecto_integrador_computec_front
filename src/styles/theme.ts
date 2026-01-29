export type ThemeMode = 'light' | 'dark';
const KEY = 'computec_theme';
export function getTheme(): ThemeMode {
    const saved = localStorage.getItem(KEY);
    return (saved === 'dark' || saved === 'light') ? saved : 'light';
}
export function setTheme(mode: ThemeMode) {
    localStorage.setItem(KEY, mode);
    document.documentElement.setAttribute('data-bs-theme', mode);
}
export function toggleTheme(): ThemeMode {
    const next: ThemeMode = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
    return next;
}
export function initTheme() {
    setTheme(getTheme());
}
