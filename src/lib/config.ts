/**
 * Shared constants. Both keys are PUBLIC keys: they exist to identify clients,
 * not to protect secrets, and are shown on the website.
 */
export const SITE_URL = "https://kenyaareadata.vercel.app";
export const API_BASE = `${SITE_URL}/api`;

export const AREAS_API_KEY = "keyPub1569gsvndc123kg9sjhg";
export const INSTITUTIONS_API_KEY = "keypubinsti1569ftyf555cfcfj88";

export const WHATSAPP_NUMBER = "254115783375";
export const AUTHOR = { name: "Joseph Muindi", url: "https://muindi.vercel.app/" };

export type ApiVersion = "v1" | "v2";
