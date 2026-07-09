import type { AuthResponse } from "./types";

const AUTH_TOKEN_STORAGE_KEY = "fullstack_app_access_token";
const AUTH_USER_STORAGE_KEY = "fullstack_app_user";
const AUTH_EXPIRES_AT_STORAGE_KEY = "fullstack_app_expires_at";

export function saveAuthSession(auth: AuthResponse) {
	localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, auth.access_token);
	localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(auth.user));
	localStorage.setItem(
		AUTH_EXPIRES_AT_STORAGE_KEY,
		String(Date.now() + auth.expires_in * 1000),
	);
}

export function hasAuthSession() {
	const token = getAuthToken();
	const expiresAt = Number(localStorage.getItem(AUTH_EXPIRES_AT_STORAGE_KEY));

	if (!token) {
		return false;
	}

	if (Number.isFinite(expiresAt) && expiresAt <= Date.now()) {
		clearAuthSession();
		return false;
	}

	return true;
}

export function getAuthToken() {
	return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

export function clearAuthSession() {
	localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
	localStorage.removeItem(AUTH_USER_STORAGE_KEY);
	localStorage.removeItem(AUTH_EXPIRES_AT_STORAGE_KEY);
}
