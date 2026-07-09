import { API_BASE_URL } from "#/lib/api";
import type { AuthResponse, LoginPayload, RegisterPayload } from "./types";

export async function login(payload: LoginPayload) {
	return authRequest("/auth/login", payload);
}

export async function register(payload: RegisterPayload) {
	return authRequest("/auth/register", payload);
}

async function authRequest(
	path: "/auth/login" | "/auth/register",
	payload: LoginPayload | RegisterPayload,
): Promise<AuthResponse> {
	const response = await fetch(`${API_BASE_URL}${path}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
	const data = (await response.json().catch(() => null)) as unknown;

	if (!response.ok) {
		throw new Error(getAuthErrorMessage(data));
	}

	return data as AuthResponse;
}

function getAuthErrorMessage(data: unknown) {
	if (
		typeof data === "object" &&
		data !== null &&
		"detail" in data &&
		typeof data.detail === "string"
	) {
		return data.detail;
	}

	if (
		typeof data === "object" &&
		data !== null &&
		"detail" in data &&
		Array.isArray(data.detail)
	) {
		return "Please check the form fields and try again.";
	}

	return "Authentication failed. Please check your details and try again.";
}
