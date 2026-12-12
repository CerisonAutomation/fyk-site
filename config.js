/* ────────────────────────────────────────────────────────────────────────
   FYK site settings — the only place to change launch facts.

   GitHub Pages serves static files and has no environment variables, so this
   file is the build configuration. Edit it, commit, push to main, done.
   ──────────────────────────────────────────────────────────────────────── */

window.FYK_CONFIG = {
  // TODO(owner): set the app's sign-up URL before launch.
  // Example: "https://app.findyourking.app/join"
  // While APP_URL is empty the form has no real endpoint: the button reads
  // "Únete a la lista" / "Join the list" and it opens an email to the founder
  // with the sender's address. It never pretends the address was saved.
  APP_URL: "",

  // TODO(owner): set the launch date once it is fixed, as YYYY-MM-DD.
  // While LAUNCH_DATE is empty the launch block says
  // "Otoño 2026 — Madrid primero" and nothing more specific.
  LAUNCH_DATE: "",

  LAUNCH_CITY: "Madrid",
  CONTACT_EMAIL: "cerisonbrown@gmail.com",
};
