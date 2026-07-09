import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { type FormEvent, useMemo, useState } from "react";
import { API_BASE_URL } from "../types";

export function useChatThread(sessionId: string) {
	const [input, setInput] = useState("");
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
	const { error, messages, sendMessage, status } = useChat({
		id: sessionId,
		transport,
	});

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const text = input.trim();
		if (!text || status !== "ready") {
			return;
		}

		setInput("");
		await sendMessage({ text });
	}

	return {
		input,
		setInput,
		error,
		messages,
		status,
		isSending: status === "submitted" || status === "streaming",
		handleSubmit,
	};
}
