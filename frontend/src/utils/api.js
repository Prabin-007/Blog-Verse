import axios from "axios";

// Same address as the site itself: Vercel (or Vite while developing) forwards /api to the server
const api = axios.create({ baseURL: "/api" });

export function getErrorMessage(error) {
  const serverMessage = error.response?.data?.error;
  if (typeof serverMessage === "string") return serverMessage;

  if (!error.response) {
    return "We could not reach the server. Check your connection and try again.";
  }
  return "Something went wrong on our side. Try again in a minute.";
}

export default api;
