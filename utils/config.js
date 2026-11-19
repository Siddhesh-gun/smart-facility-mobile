// Central configuration for Backend API URLs and live server fallback

export const BASE_SERVER_URL = "http://110.227.253.23";
export const LOCAL_SERVER_URL = "http://110.227.253.23"; // Local alias

export const API_URLS = {
  CCTV: `${BASE_SERVER_URL}:8702`,
  ATTENDANCE: `${BASE_SERVER_URL}:8602`,
  ATTENDANCE_LOCAL: `${LOCAL_SERVER_URL}:8602`,
  SAFETY: `${BASE_SERVER_URL}:8702`, // Live unified Camera Router & Safety AI port
  TRANSPORT: `${BASE_SERVER_URL}:8730`,
  VISITOR: `${BASE_SERVER_URL}:8730`,
  ASSEMBLY: `${BASE_SERVER_URL}:8708`,
  INSTRUCTION: `${BASE_SERVER_URL}:8730`,
  AUTH: `${BASE_SERVER_URL}:8701`,
};

export default {
  BASE_SERVER_URL,
  LOCAL_SERVER_URL,
  API_URLS,
};
