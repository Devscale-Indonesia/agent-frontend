import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { API_BASE_URL, authHeaders } from "#/lib/api";
import { consumePendingSessionMessage } from "../utils";

type UseChatThreadOptions = {
	canSendPendingMessage?: boolean;
	initialMessages: UIMessage[];
	sessionId: string;
};

export function useChatThread({
	canSendPendingMessage = true,
	initialMessages,
	sessionId,
}: UseChatThreadOptions) {
	const [input, setInput] = useState("");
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
	const { error, messages, sendMessage, status } = useChat({
		id: sessionId,
		messages: initialMessages,
		transport,
	});

	useEffect(() => {
		if (consumedPendingSessionId.current === sessionId) {
			return;
		}

		if (!canSendPendingMessage || status !== "ready") {
			return;
		}

		consumedPendingSessionId.current = sessionId;
		const pendingMessage = consumePendingSessionMessage(sessionId);
		if (!pendingMessage) {
			return;
		}

		void sendMessage({ text: pendingMessage });
	}, [canSendPendingMessage, sendMessage, sessionId, status]);

	async function sendText(text: string) {
		if (status !== "ready") {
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
		sendText,
	};
}
