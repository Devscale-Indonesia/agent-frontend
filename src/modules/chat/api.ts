import { apiFetch } from "#/lib/api";
import type {
	ChatSession,
	CreateSessionResponse,
	SessionReplayResponse,
	SessionResponse,
} from "./types";
import { formatSessionDate } from "./utils";

const NEW_SESSION_TITLE = "New thread";
const LOAD_SESSIONS_ERROR = "Could not load sessions.";
const CREATE_SESSION_ERROR = "Could not create session.";
const LOAD_CHAT_HISTORY_ERROR = "Could not load chat history.";

export type ChatShellLoaderData = {
	sessions: ChatSession[];
	sessionsError: string | null;
};

export type SessionRouteLoaderData = ChatShellLoaderData & {
	messages: SessionReplayResponse["messages"];
	replayError: string | null;
};

export async function loadChatShellData(
	signal?: AbortSignal,
): Promise<ChatShellLoaderData> {
	try {
		return {
			sessions: await listSessions(signal),
			sessionsError: null,
		};
	} catch (error) {
		if (isAbortError(error)) {
			throw error;
		}

		return {
			sessions: [],
			sessionsError: LOAD_SESSIONS_ERROR,
		};
	}
}

export async function loadSessionRouteData(
	sessionId: string,
	signal?: AbortSignal,
): Promise<SessionRouteLoaderData> {
	const [sessionsResult, replayResult] = await Promise.allSettled([
		listSessions(signal),
		getSessionReplay(sessionId, signal),
	]);

	if (
		sessionsResult.status === "rejected" &&
		isAbortError(sessionsResult.reason)
	) {
		throw sessionsResult.reason;
	}

	if (replayResult.status === "rejected" && isAbortError(replayResult.reason)) {
		throw replayResult.reason;
	}

	return {
		sessions: sessionsResult.status === "fulfilled" ? sessionsResult.value : [],
		sessionsError:
			sessionsResult.status === "fulfilled" ? null : LOAD_SESSIONS_ERROR,
		messages:
			replayResult.status === "fulfilled" ? replayResult.value.messages : [],
		replayError:
			replayResult.status === "fulfilled" ? null : LOAD_CHAT_HISTORY_ERROR,
	};
}

export async function createChatSession() {
	const response = await apiFetch("/sessions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify({ title: NEW_SESSION_TITLE }),
	});

	if (!response.ok) {
		throw new Error(CREATE_SESSION_ERROR);
	}

	const data = (await response.json()) as CreateSessionResponse;

	return {
		id: data.session_id,
		title: NEW_SESSION_TITLE,
		createdAt: formatSessionDate(new Date().toISOString()),
	} satisfies ChatSession;
}

async function listSessions(signal?: AbortSignal) {
	const response = await apiFetch("/sessions", { signal });

	if (!response.ok) {
		throw new Error(LOAD_SESSIONS_ERROR);
	}

	const data = (await response.json()) as SessionResponse[];

	return [...data]
		.sort(
			(left, right) =>
				new Date(right.created_at).getTime() -
				new Date(left.created_at).getTime(),
		)
		.map(mapSessionResponse);
}

async function getSessionReplay(sessionId: string, signal?: AbortSignal) {
	const response = await apiFetch(`/session/${encodeURIComponent(sessionId)}`, {
		signal,
	});

	if (!response.ok) {
		throw new Error(LOAD_CHAT_HISTORY_ERROR);
	}

	return (await response.json()) as SessionReplayResponse;
}

function mapSessionResponse(session: SessionResponse): ChatSession {
	return {
		id: session.id,
		title: session.title,
		createdAt: formatSessionDate(session.created_at),
	};
}

function isAbortError(error: unknown) {
	return error instanceof DOMException && error.name === "AbortError";
}
