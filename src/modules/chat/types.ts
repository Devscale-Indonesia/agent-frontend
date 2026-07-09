import type { UIMessage } from "ai";

export { API_BASE_URL } from "#/lib/api";

export type SessionResponse = {
	id: string;
	title: string;
	created_at: string;
};

export type SessionReplayResponse = SessionResponse & {
	messages: UIMessage[];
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
