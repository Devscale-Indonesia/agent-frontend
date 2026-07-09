import { getAuthToken } from "#/modules/auth/storage";

export const API_BASE_URL = import.meta.env.VITE_API_URL;

export function authHeaders(headers?: HeadersInit) {
	const nextHeaders = new Headers(headers);
	const token = getAuthToken();

	if (token) {
		nextHeaders.set("Authorization", `Bearer ${token}`);
	}

	return nextHeaders;
}

export function apiFetch(path: string, init: RequestInit = {}) {
	return fetch(`${API_BASE_URL}${path}`, {
		...init,
		headers: authHeaders(init.headers),
	});
}
