import { SendHorizontal } from "lucide-react";
import { useChatThread } from "../hooks/use-chat-thread";
import { ChatMessage } from "./chat-message";

export function ChatThread({ sessionId }: { sessionId: string }) {
	const {
		input,
		setInput,
		error,
		replayError,
		messages,
		status,
		isLoadingReplay,
		isSending,
		handleSubmit,
	} = useChatThread(sessionId);

	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<div className="min-h-0 flex-1 space-y-6 overflow-y-auto pb-4 pt-2">
				{isLoadingReplay && (
					<div className="flex min-h-full items-center justify-center text-center text-sm text-zinc-500 dark:text-zinc-400">
						Loading chat...
					</div>
				)}
				{!isLoadingReplay && messages.length === 0 && (
					<div className="flex min-h-full items-center justify-center text-center">
						<h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
							What can I help with?
						</h1>
					</div>
				)}
				{messages.map((message) => (
					<ChatMessage key={message.id} message={message} />
				))}
				{isSending && <p className="text-sm text-zinc-500">Thinking...</p>}
				{error && (
					<p className="text-sm text-red-600 dark:text-red-400">
						{error.message || "Something went wrong."}
					</p>
				)}
				{replayError && (
					<p className="text-sm text-red-600 dark:text-red-400">
						{replayError}
					</p>
				)}
			</div>

			<form
				className="shrink-0 bg-white pb-4 pt-3 dark:bg-zinc-950 md:pb-6"
				onSubmit={handleSubmit}
			>
				<label className="sr-only" htmlFor="chat-message">
					Message
				</label>
				<div className="rounded-3xl border border-zinc-300 bg-white p-2 shadow-[0_10px_32px_rgba(39,39,42,0.1)] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
					<textarea
						className="min-h-14 w-full resize-none bg-transparent px-3 py-3 text-[15px] leading-6 text-zinc-900 outline-none placeholder:text-zinc-500 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-100"
						disabled={status !== "ready" || isLoadingReplay}
						id="chat-message"
						onChange={(event) => setInput(event.target.value)}
						placeholder="Ask anything"
						rows={2}
						value={input}
					/>
					<div className="flex justify-end px-1 pb-1">
						<button
							className="inline-flex size-9 items-center justify-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
							disabled={!input.trim() || status !== "ready" || isLoadingReplay}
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
		</div>
	);
}
