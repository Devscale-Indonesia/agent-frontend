import type { AuthResponse } from "./types";

const AUTH_TOKEN_STORAGE_KEY = "fullstack_app_access_token";
const AUTH_USER_STORAGE_KEY = "fullstack_app_user";

export function saveAuthSession(auth: AuthResponse) {
	localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, auth.access_token);
	localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(auth.user));
}

export function hasAuthSession() {
	return Boolean(localStorage.getItem(AUTH_TOKEN_STORAGE_KEY));
}
