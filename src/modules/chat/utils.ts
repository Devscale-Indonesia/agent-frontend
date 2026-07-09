import type { UIMessage } from "ai";

const PENDING_SESSION_MESSAGE_PREFIX = "fullstack_app_pending_session_message:";

export type MessagePart = UIMessage["parts"][number];

export type ToolPart = MessagePart & {
	state?: string;
	toolCallId?: string;
	toolName?: string;
	input?: unknown;
	output?: unknown;
	errorText?: string;
};

export function isToolPart(part: MessagePart): part is ToolPart {
	return part.type === "dynamic-tool" || part.type.startsWith("tool-");
}

export function getMessagePartKey(part: MessagePart) {
	if ("toolCallId" in part) {
		return `${part.type}-${part.toolCallId}`;
	}

	if ("sourceId" in part) {
		return `${part.type}-${part.sourceId}`;
	}

	if ("id" in part && typeof part.id === "string") {
		return `${part.type}-${part.id}`;
	}

	if ("text" in part) {
		return `${part.type}-${part.text.slice(0, 48)}`;
	}

	return part.type;
}

export function formatSessionDate(value: string) {
	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return date.toLocaleDateString(undefined, {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
}

export function formatUnknown(value: unknown) {
	if (typeof value === "string") {
		return value;
	}

	return JSON.stringify(value, null, 2);
}

export function savePendingSessionMessage(sessionId: string, message: string) {
	sessionStorage.setItem(
		`${PENDING_SESSION_MESSAGE_PREFIX}${sessionId}`,
		message,
	);
}

export function consumePendingSessionMessage(sessionId: string) {
	const key = `${PENDING_SESSION_MESSAGE_PREFIX}${sessionId}`;
	const message = sessionStorage.getItem(key);
	sessionStorage.removeItem(key);

	return message?.trim() || null;
}
