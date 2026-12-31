export const initializePreferences = `try {
  const root = document.documentElement;
  const theme = localStorage.getItem("wariga.theme");
  if (theme === "wengi" || theme === "rahina") root.dataset.theme = theme;
  if (localStorage.getItem("wariga.lang") === "en") root.lang = "en";
} catch {}`;
