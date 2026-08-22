/**
 * Production deep link used in signup / password-reset emails.
 * Must stay on the app scheme — never localhost — so confirmation
 * opens the installed APK instead of a local web URL.
 */
export const AUTH_REDIRECT_URL = 'quranapp://auth/callback';
