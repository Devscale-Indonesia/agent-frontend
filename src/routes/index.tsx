import { useChat } from "@ai-sdk/react";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Bot, PenLine, SendHorizontal, User } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/")({ component: Home });

const API_BASE_URL = "http://localhost:8000";

type SessionResponse = {
	id: string;
	title: string;
	created_at: string;
};

type CreateSessionResponse = {
	session_id: string;
};

type ChatSession = {
	id: string;
	title: string;
	createdAt: string;
};

type MessagePart = UIMessage["parts"][number];

type ToolPart = MessagePart & {
	state?: string;
	toolCallId?: string;
	toolName?: string;
	input?: unknown;
	output?: unknown;
	errorText?: string;
};

function Home() {
	const [sessions, setSessions] = useState<ChatSession[]>([]);
	const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
	const [isLoadingSessions, setIsLoadingSessions] = useState(true);
	const [isCreatingSession, setIsCreatingSession] = useState(false);
	const [sessionError, setSessionError] = useState<string | null>(null);

	useEffect(() => {
		const controller = new AbortController();

		async function loadSessions() {
			try {
				setIsLoadingSessions(true);
				setSessionError(null);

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
				setActiveSessionId((currentSessionId) => {
					if (currentSessionId) {
						return currentSessionId;
					}

					return nextSessions[0]?.id ?? null;
				});
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError") {
					return;
				}

				setSessionError("Could not load sessions.");
			} finally {
				setIsLoadingSessions(false);
			}
		}

		loadSessions();

		return () => controller.abort();
	}, []);

	const activeSession =
		sessions.find((session) => session.id === activeSessionId) ?? null;

	async function createSession() {
		try {
			setIsCreatingSession(true);
			setSessionError(null);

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
			const newSession = {
				id: data.session_id,
				title,
				createdAt: formatSessionDate(new Date().toISOString()),
			};

			setSessions((currentSessions) => [newSession, ...currentSessions]);
			setActiveSessionId(newSession.id);
		} catch {
			setSessionError("Could not create session.");
		} finally {
			setIsCreatingSession(false);
		}
	}

	return (
		<main className="min-h-[100dvh] bg-[#f7f7f4] text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
			<div className="grid min-h-[100dvh] md:grid-cols-[292px_minmax(0,1fr)]">
				<aside className="hidden border-zinc-200 bg-[#efeee9] md:flex md:min-h-[100dvh] md:flex-col md:border-r dark:border-zinc-800 dark:bg-zinc-900">
					<div className="flex h-16 items-center px-4">
						<button
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
							disabled={isCreatingSession}
							onClick={createSession}
							type="button"
						>
							<PenLine className="size-4" />
							New chat
						</button>
					</div>

					<div className="flex-1 overflow-y-auto px-3 pb-4">
						<p className="px-3 pb-2 text-xs font-medium text-zinc-500 dark:text-zinc-500">
							Recent
						</p>
						<SessionList
							activeSessionId={activeSessionId}
							isLoading={isLoadingSessions}
							onSelectSession={setActiveSessionId}
							sessions={sessions}
						/>
						{sessionError && (
							<p className="px-3 pt-3 text-xs text-red-600 dark:text-red-400">
								{sessionError}
							</p>
						)}
					</div>
				</aside>

				<section className="flex min-h-[100dvh] min-w-0 flex-col">
					<header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 bg-[#f7f7f4]/90 px-4 backdrop-blur md:px-6 dark:border-zinc-800 dark:bg-zinc-950/90">
						<p className="min-w-0 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
							{activeSession?.title ?? "No active chat"}
						</p>
						<button
							className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
							disabled={isCreatingSession}
							onClick={createSession}
							type="button"
						>
							<PenLine className="size-4" />
							New chat
						</button>
					</header>

					<div className="flex-1 overflow-y-auto">
						<div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 md:py-10">
							<div className="rounded-2xl border border-zinc-200 bg-white/70 p-4 shadow-sm shadow-zinc-200/60 md:hidden dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
								<p className="mb-3 text-sm font-semibold">Recent chats</p>
								<SessionList
									activeSessionId={activeSessionId}
									isLoading={isLoadingSessions}
									onSelectSession={setActiveSessionId}
									sessions={sessions.slice(0, 4)}
									variant="mobile"
								/>
								{sessionError && (
									<p className="pt-3 text-xs text-red-600 dark:text-red-400">
										{sessionError}
									</p>
								)}
							</div>

							{activeSessionId ? (
								<ChatThread key={activeSessionId} sessionId={activeSessionId} />
							) : (
								<div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:shadow-none">
									Create a new chat to start.
								</div>
							)}
						</div>
					</div>
				</section>
			</div>
		</main>
	);
}

function SessionList({
	activeSessionId,
	isLoading,
	onSelectSession,
	sessions,
	variant = "desktop",
}: {
	activeSessionId: string | null;
	isLoading: boolean;
	onSelectSession: (sessionId: string) => void;
	sessions: ChatSession[];
	variant?: "desktop" | "mobile";
}) {
	if (isLoading) {
		return <p className="px-3 text-sm text-zinc-500">Loading sessions...</p>;
	}

	if (sessions.length === 0) {
		return <p className="px-3 text-sm text-zinc-500">No sessions yet.</p>;
	}

	if (variant === "mobile") {
		return (
			<div className="flex gap-2 overflow-x-auto pb-1">
				{sessions.map((session) => (
					<SessionButton
						key={session.id}
						isActive={session.id === activeSessionId}
						onClick={() => onSelectSession(session.id)}
						session={session}
						variant="mobile"
					/>
				))}
			</div>
		);
	}

	return (
		<div className="space-y-1">
			{sessions.map((session) => (
				<SessionButton
					key={session.id}
					isActive={session.id === activeSessionId}
					onClick={() => onSelectSession(session.id)}
					session={session}
				/>
			))}
		</div>
	);
}

function SessionButton({
	isActive,
	onClick,
	session,
	variant = "desktop",
}: {
	isActive: boolean;
	onClick: () => void;
	session: ChatSession;
	variant?: "desktop" | "mobile";
}) {
	const activeClass =
		"bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950";
	const inactiveClass =
		"text-zinc-700 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800";
	const mobileInactiveClass =
		"border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300";
	const mobileActiveClass =
		"border-zinc-950 bg-zinc-950 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950";

	return (
		<button
			className={
				variant === "mobile"
					? `w-52 shrink-0 rounded-xl border px-3 py-3 text-left transition active:scale-[0.99] ${
							isActive ? mobileActiveClass : mobileInactiveClass
						}`
					: `group w-full rounded-lg px-3 py-2.5 text-left transition active:scale-[0.99] ${
							isActive ? activeClass : inactiveClass
						}`
			}
			onClick={onClick}
			type="button"
		>
			<span className="flex items-start justify-between gap-3">
				<span className="block min-w-0 truncate text-sm font-medium">
					{session.title}
				</span>
				<span
					className={`shrink-0 text-[11px] ${
						isActive ? "text-zinc-300 dark:text-zinc-700" : "text-zinc-500"
					}`}
				>
					{session.createdAt}
				</span>
			</span>
		</button>
	);
}

function ChatThread({ sessionId }: { sessionId: string }) {
	const [input, setInput] = useState("");
	const transport = useMemo(
		() =>
			new DefaultChatTransport({
				api: `${API_BASE_URL}/chat`,
				prepareSendMessagesRequest: ({ messages }) => ({
					body: {
						messages,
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

	const isSending = status === "submitted" || status === "streaming";

	return (
		<>
			<div className="space-y-7">
				{messages.length === 0 && (
					<div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:shadow-none">
						Start the conversation below.
					</div>
				)}
				{messages.map((message) => (
					<ChatMessage key={message.id} message={message} />
				))}
				{isSending && (
					<p className="px-12 text-sm text-zinc-500">Thinking...</p>
				)}
				{error && (
					<p className="px-12 text-sm text-red-600 dark:text-red-400">
						{error.message || "Something went wrong."}
					</p>
				)}
			</div>

			<form className="sticky bottom-0 pt-3" onSubmit={handleSubmit}>
				<label className="sr-only" htmlFor="chat-message">
					Message
				</label>
				<div className="rounded-2xl border border-zinc-300 bg-white p-2 shadow-[0_18px_48px_rgba(39,39,42,0.12)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
					<textarea
						className="min-h-14 w-full resize-none bg-transparent px-3 py-3 text-[15px] leading-6 text-zinc-900 outline-none placeholder:text-zinc-500 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-100"
						disabled={status !== "ready"}
						id="chat-message"
						onChange={(event) => setInput(event.target.value)}
						placeholder="Ask anything"
						rows={2}
						value={input}
					/>
					<div className="flex justify-end px-1 pb-1">
						<button
							className="inline-flex size-9 items-center justify-center rounded-lg bg-zinc-950 text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
							disabled={!input.trim() || status !== "ready"}
							type="submit"
						>
							<SendHorizontal className="size-5" />
							<span className="sr-only">Send message</span>
						</button>
					</div>
				</div>
				<p className="mt-2 text-center text-xs text-zinc-500">
					Assistant responses can contain mistakes. Check important information.
				</p>
			</form>
		</>
	);
}

function ChatMessage({ message }: { message: UIMessage }) {
	const isUser = message.role === "user";

	return (
		<article className={`flex gap-4 ${isUser ? "justify-end" : ""}`}>
			{!isUser && (
				<div className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950">
					<Bot className="size-4" />
				</div>
			)}
			<div
				className={`max-w-[min(100%,42rem)] rounded-2xl px-4 py-3 text-[15px] leading-7 shadow-sm ${
					isUser
						? "bg-zinc-950 text-zinc-50 shadow-zinc-300/60 dark:bg-zinc-100 dark:text-zinc-950 dark:shadow-none"
						: "border border-zinc-200 bg-white text-zinc-800 shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:shadow-none"
				}`}
			>
				{message.parts.map((part) => (
					<MessagePartView
						key={`${message.id}-${getMessagePartKey(part)}`}
						part={part}
					/>
				))}
			</div>
			{isUser && (
				<div className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white dark:bg-emerald-500 dark:text-zinc-950">
					<User className="size-4" />
				</div>
			)}
		</article>
	);
}

function MessagePartView({ part }: { part: MessagePart }) {
	if (part.type === "text") {
		return <p className="whitespace-pre-wrap">{part.text}</p>;
	}

	if (part.type === "reasoning" && part.text.trim()) {
		return (
			<pre className="mb-3 whitespace-pre-wrap rounded-lg bg-zinc-100 p-3 text-xs leading-5 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
				{part.text}
			</pre>
		);
	}

	if (isToolPart(part)) {
		return <ToolPartView part={part} />;
	}

	return null;
}

function ToolPartView({ part }: { part: ToolPart }) {
	const toolName =
		part.toolName ??
		(part.type.startsWith("tool-") ? part.type.slice(5) : "tool");

	return (
		<div className="my-2 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs leading-5 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
			<p className="font-medium">
				Tool call: {toolName}
				{part.state ? ` (${part.state})` : ""}
			</p>
			{"input" in part && part.input !== undefined && (
				<pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
					{formatUnknown(part.input)}
				</pre>
			)}
			{"output" in part && part.output !== undefined && (
				<pre className="mt-2 overflow-x-auto whitespace-pre-wrap">
					{formatUnknown(part.output)}
				</pre>
			)}
			{"errorText" in part && part.errorText && (
				<p className="mt-2 text-red-600 dark:text-red-400">{part.errorText}</p>
			)}
		</div>
	);
}

function isToolPart(part: MessagePart): part is ToolPart {
	return part.type === "dynamic-tool" || part.type.startsWith("tool-");
}

function getMessagePartKey(part: MessagePart) {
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

function formatSessionDate(value: string) {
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

function formatUnknown(value: unknown) {
	if (typeof value === "string") {
		return value;
	}

	return JSON.stringify(value, null, 2);
}
