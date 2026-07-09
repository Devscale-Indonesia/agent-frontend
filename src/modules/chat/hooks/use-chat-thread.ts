import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { API_BASE_URL, type SessionReplayResponse } from "../types";

export function useChatThread(sessionId: string) {
	const [input, setInput] = useState("");
	const [isLoadingReplay, setIsLoadingReplay] = useState(true);
	const [replayError, setReplayError] = useState<string | null>(null);
	const transport = useMemo(
		() =>
			new DefaultChatTransport({
				api: `${API_BASE_URL}/chat`,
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

				const response = await fetch(`${API_BASE_URL}/session/${sessionId}`, {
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

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const text = input.trim();
		if (!text || status !== "ready" || isLoadingReplay) {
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
		handleSubmit,
	};
}
