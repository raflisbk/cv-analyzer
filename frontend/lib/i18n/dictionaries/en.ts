import errorsEn from "./errors-en";
import uploadEn from "./upload-en";
import appEn from "./app-en";
import appExportEn from "./app-export-en";
import appReportEn from "./app-report-en";
import appWorkspaceEn from "./app-workspace-en";
import appWorkspacePanelEn from "./app-workspace-panel-en";
import pathyEn from "./pathy-en";
import landingEn from "./landing-en";
const en = {
  nav: {
    main: "Main navigation",
    home: "pathkr home",
    products: "Products",
    how: "How it works",
    features: "Features",
    login: "Log in",
    openApp: "Open app",
    menu: "Navigation menu",
    mobile: "Mobile navigation",
    openMenu: "Open navigation menu",
    closeMenu: "Close menu",
    language: "Language",
    switchLanguage: "Switch to Bahasa Indonesia",
    analyzer: "CV Analyzer",
    builder: "CV Builder",
    connect: "Job Connect",
    comingSoon: "Coming soon",
  },
  toggles: {
    theme: "Toggle theme",
    language: "Switch language",
  },
  auth: {
    title: "Sign in to continue",
    body: "You need an account to analyze your CV and come back to your results anytime.",
    button: "Sign in with Google",
    loading: "Signing in...",
    failed: "Sign in failed",
    failedDescription: "Could not sign in with Google. Please try again.",
    close: "Close",
    footnote: "Your CV stays yours.",
    tagline: "Your career path is waiting",
    restore: {
      title: "Restoring your session…",
      slow: "This is taking longer than usual.",
      retry: "Try again",
      login: "Log in again",
      noscript: "JavaScript is required to restore your session.",
      loginLink: "Go to login",
      stale: "pathkr was updated. Reload to continue.",
    },
  },
  account: {
    menu: "Account menu",
    workspace: "My workspace",
    cvs: "My CVs",
    sessions: "Active sessions",
    logout: "Log out",
    logoutAll: "Log out of all devices",
    confirmAll: "Sign out everywhere?",
    confirmAllLabel: "Confirm log out of all devices",
    confirm: "Yes",
    cancel: "Cancel",
    settings: "Settings",
    soon: "Soon",
    lastUsed: "Last used {date}",
    current: "Current session",
    sessionDescription: "Devices signed in to your account.",
    sessionsError: "Could not load sessions.",
    signOutError: "Could not sign out this session.",
    signOut: "Sign out",
    mobileLogin: "Log in to start",
  },
  app: appEn,
  landing: landingEn,
  pathy: pathyEn,
  appExport: appExportEn,
  appReport: appReportEn,
  appWorkspace: appWorkspaceEn,
  appWorkspacePanel: appWorkspacePanelEn,
  errors: errorsEn,
  upload: uploadEn,
  common: { language: "Language" },
} as const;
export default en;
