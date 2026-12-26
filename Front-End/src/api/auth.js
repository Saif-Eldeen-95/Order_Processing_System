import { request } from "./http";
import { loadUser } from "../utils/session";

export const login = (username, password) =>
  request("/auth/login", {
    method: "POST",
    body: { username, password },
  });

export const signup = (details) =>
  request("/auth/signup", {
    method: "POST",
    body: details,
  });

export const updateProfile = async (userId, details) => {
  const updated = await request(`/auth/profile/${encodeURIComponent(userId)}`, {
    method: "PUT",
    body: details,
  });

  // The profile endpoint returns public user data without issuing a new token.
  return { ...updated, token: loadUser()?.token };
};

export const logout = (userId) =>
  request(`/auth/logout/${encodeURIComponent(userId)}`, {
    method: "POST",
  });
