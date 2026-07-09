export const API_BASE_URL = import.meta.env.VITE_API_URL;

export type SessionResponse = {
	id: string;
	title: string;
	created_at: string;
};

export type CreateSessionResponse = {
	session_id: string;
};

export type ChatSession = {
	id: string;
	title: string;
	createdAt: string;
};

export type SessionListVariant = "desktop" | "mobile";
