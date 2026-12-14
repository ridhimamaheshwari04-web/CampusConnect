/* global __APP_ENV__ */

/**
 * Centralized environment configuration.
 * Reads Vite-injected __APP_ENV__ in browser builds and falls back to process.env in Jest/Node.
 */
const rawEnv =
  typeof __APP_ENV__ !== 'undefined'
    ? __APP_ENV__
    : typeof process !== 'undefined' && process.env
      ? process.env
      : {}

export const ENV = {
  APP_NAME: rawEnv.VITE_APP_NAME || 'CampusConnect',
  API_TIMEOUT_MS: Number(rawEnv.VITE_API_TIMEOUT_MS) || 8000,
  QUOTES_API_BASE: rawEnv.VITE_QUOTES_API_BASE || 'https://dummyjson.com',
  TRIVIA_API_BASE: rawEnv.VITE_TRIVIA_API_BASE || 'https://opentdb.com',
}

export default ENV
