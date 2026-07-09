import { SendHorizontal } from "lucide-react";
import { useChatThread } from "../hooks/use-chat-thread";
import { ChatMessage } from "./chat-message";

export function ChatThread({ sessionId }: { sessionId: string }) {
	const { input, setInput, error, messages, status, isSending, handleSubmit } =
		useChatThread(sessionId);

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
