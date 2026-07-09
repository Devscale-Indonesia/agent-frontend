import { useEffect, useState } from "react";
import {
	API_BASE_URL,
	type ChatSession,
	type CreateSessionResponse,
	type SessionResponse,
} from "../types";
import { formatSessionDate } from "../utils";

export function useSessions() {
	const [sessions, setSessions] = useState<ChatSession[]>([]);
	const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [isCreating, setIsCreating] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		async function loadSessions() {
			try {
				setIsLoading(true);
				setError(null);

				const response = await fetch(`${API_BASE_URL}/sessions`, {
					signal: controller.signal,
				});

				if (!response.ok) {
					throw new Error("Could not load sessions.");
				}

				const data = (await response.json()) as SessionResponse[];
				const nextSessions = [...data]
					.sort(
						(left, right) =>
							new Date(right.created_at).getTime() -
							new Date(left.created_at).getTime(),
					)
					.map((session) => ({
						id: session.id,
						title: session.title,
						createdAt: formatSessionDate(session.created_at),
					}));

				setSessions(nextSessions);
				setActiveSessionId((current) => current ?? nextSessions[0]?.id ?? null);
			} catch (err) {
				if (err instanceof DOMException && err.name === "AbortError") {
					return;
				}

				setError("Could not load sessions.");
			} finally {
				setIsLoading(false);
			}
		}

		loadSessions();

		return () => controller.abort();
	}, []);

	const activeSession =
		sessions.find((session) => session.id === activeSessionId) ?? null;

	async function createSession() {
		try {
			setIsCreating(true);
			setError(null);

			const title = "New thread";
			const response = await fetch(`${API_BASE_URL}/sessions`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ title }),
			});

			if (!response.ok) {
				throw new Error("Could not create session.");
			}

			const data = (await response.json()) as CreateSessionResponse;
			const newSession: ChatSession = {
				id: data.session_id,
				title,
				createdAt: formatSessionDate(new Date().toISOString()),
			};

			setSessions((current) => [newSession, ...current]);
			setActiveSessionId(newSession.id);
		} catch {
			setError("Could not create session.");
		} finally {
			setIsCreating(false);
		}
	}

	return {
		sessions,
		activeSession,
		activeSessionId,
		setActiveSessionId,
		isLoading,
		isCreating,
		error,
		createSession,
	};
}
