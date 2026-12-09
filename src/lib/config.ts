/**
 * Shared constants. Both keys are PUBLIC keys: they identify clients,
 * they do not protect secrets, and they are shown on the website.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://kenyaareadata.vercel.app";

export const API_BASE = `${SITE_URL}/api`;
export const SITE_NAME = "Kenya Data API";

export const AREAS_API_KEY = "keyPub1569gsvndc123kg9sjhg";
export const INSTITUTIONS_API_KEY = "keypubinsti1569ftyf555cfcfj88";

export const WHATSAPP_NUMBER = "254115783375";
export const WHATSAPP_PHONE = WHATSAPP_NUMBER;
export const WHATSAPP_DEFAULT_MESSAGE =
  "Hi Joseph! I'm checking out the Kenya Data API (kenyaareadata.vercel.app).";

export const AUTHOR = {
  name: "Joseph Muindi",
  url: "https://muindi.vercel.app/",
};