import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { API_BASE_URL, apiFetch, authHeaders } from "#/lib/api";
import type { SessionReplayResponse } from "../types";
import { consumePendingSessionMessage } from "../utils";

export function useChatThread(sessionId: string) {
	const [input, setInput] = useState("");
	const [isLoadingReplay, setIsLoadingReplay] = useState(true);
	const [replayError, setReplayError] = useState<string | null>(null);
	const consumedPendingSessionId = useRef<string | null>(null);
	const transport = useMemo(
		() =>
			new DefaultChatTransport({
				api: `${API_BASE_URL}/chat`,
				headers: () => authHeaders(),
				prepareSendMessagesRequest: ({ messages }) => ({
					body: {
						message: messages[messages.length - 1],
						session_id: sessionId,
					},
				}),
			}),
		[sessionId],
	);
	const { error, messages, sendMessage, setMessages, status } = useChat({
		id: sessionId,
		transport,
	});

	useEffect(() => {
		const controller = new AbortController();

		async function loadReplay() {
			try {
				setIsLoadingReplay(true);
				setReplayError(null);
				setMessages([]);

				const response = await apiFetch(`/session/${sessionId}`, {
					signal: controller.signal,
				});

				if (!response.ok) {
					throw new Error("Could not load chat history.");
				}

				const data = (await response.json()) as SessionReplayResponse;
				setMessages(data.messages);
			} catch (err) {
				if (err instanceof DOMException && err.name === "AbortError") {
					return;
				}

				setReplayError("Could not load chat history.");
			} finally {
				setIsLoadingReplay(false);
			}
		}

		loadReplay();

		return () => controller.abort();
	}, [sessionId, setMessages]);

	useEffect(() => {
		if (
			consumedPendingSessionId.current === sessionId ||
			isLoadingReplay ||
			replayError ||
			status !== "ready"
		) {
			return;
		}

		consumedPendingSessionId.current = sessionId;
		const pendingMessage = consumePendingSessionMessage(sessionId);
		if (!pendingMessage) {
			return;
		}

		void sendMessage({ text: pendingMessage });
	}, [isLoadingReplay, replayError, sendMessage, sessionId, status]);

	async function sendText(text: string) {
		if (status !== "ready" || isLoadingReplay) {
			return;
		}

		setInput("");
		await sendMessage({ text });
	}

	return {
		input,
		setInput,
		error,
		replayError,
		messages,
		status,
		isLoadingReplay,
		isSending: status === "submitted" || status === "streaming",
		sendText,
	};
}
