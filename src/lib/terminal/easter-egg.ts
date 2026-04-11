// Easter egg configuration
export const EASTER_EGG_COOKIE_NAME = 'fs_destroyed';
export const EASTER_EGG_COOKIE_TTL_SECONDS = 60; // Cookie expires after 60 seconds
export const RM_DELAY_PER_NODE_MS = 10; // 10ms delay per node deletion

/**
 * Set a cookie with expiration
 */
export function setCookie(name: string, value: string, seconds: number): void {
  if (typeof document === 'undefined') return;

  const expires = new Date();
  expires.setTime(expires.getTime() + seconds * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
}

/**
 * Get a cookie value
 */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;

  const nameEQ = `${name}=`;
  const cookies = document.cookie.split(';');

  for (let i = 0; i < cookies.length; i++) {
    let cookie = cookies[i];
    while (cookie.charAt(0) === ' ') cookie = cookie.substring(1, cookie.length);
    if (cookie.indexOf(nameEQ) === 0) {
      return cookie.substring(nameEQ.length, cookie.length);
    }
  }

  return null;
}

/**
 * Check if the easter egg cookie exists
 */
export function isEasterEggActive(): boolean {
  return getCookie(EASTER_EGG_COOKIE_NAME) !== null;
}
