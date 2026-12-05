/**
 * Shared container classes so every section aligns to identical horizontal
 * outer margins and max-width boundaries.
 */
export const GRID_CONTAINER =
  "w-full max-w-[1600px] mx-auto px-3 sm:px-4 md:px-5";

/**
 * Strict responsive column tracks:
 * - Mobile (<768px): strictly 8 columns
 * - Big screen (>=768px): strictly 12 columns
 */
export const GRID_TRACKS =
  "grid grid-cols-8 md:grid-cols-12 gap-x-2 sm:gap-x-3 md:gap-x-3 lg:gap-x-4";
