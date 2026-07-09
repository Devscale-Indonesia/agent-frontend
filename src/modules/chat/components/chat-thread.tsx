import { useEffect, useRef, useState } from "react";
import { useChatThread } from "../hooks/use-chat-thread";
import { ChatComposer } from "./chat-composer";
import { ChatMessage } from "./chat-message";

const BOTTOM_STICKINESS_THRESHOLD = 120;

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
		sendText,
	} = useChatThread(sessionId);
	const scrollAreaRef = useRef<HTMLDivElement>(null);
	const composerRef = useRef<HTMLDivElement>(null);
	const shouldStickToBottomRef = useRef(true);
	const [composerHeight, setComposerHeight] = useState(0);

	useEffect(() => {
		if (!shouldStickToBottomRef.current) {
			return;
		}

		const scrollArea = scrollAreaRef.current;
		if (!scrollArea) {
			return;
		}

		const frame = requestAnimationFrame(() => {
			scrollArea.scrollTop = scrollArea.scrollHeight;
		});

		return () => cancelAnimationFrame(frame);
	});

	useEffect(() => {
		const composerElement = composerRef.current;
		if (!composerElement) {
			return;
		}
		const measuredComposerElement = composerElement;

		function updateComposerHeight() {
			setComposerHeight(measuredComposerElement.getBoundingClientRect().height);
		}

		updateComposerHeight();

		const resizeObserver = new ResizeObserver(updateComposerHeight);
		resizeObserver.observe(measuredComposerElement);

		return () => resizeObserver.disconnect();
	}, []);

	function handleScroll() {
		const scrollArea = scrollAreaRef.current;
		if (!scrollArea) {
			return;
		}

		const distanceFromBottom =
			scrollArea.scrollHeight - scrollArea.scrollTop - scrollArea.clientHeight;
		shouldStickToBottomRef.current =
			distanceFromBottom <= BOTTOM_STICKINESS_THRESHOLD;
	}

	async function handleSend(message: string) {
		shouldStickToBottomRef.current = true;
		await sendText(message);
	}

	return (
		<div className="relative min-h-0 flex-1">
			<div
				className="absolute inset-0 overflow-y-auto"
				onScroll={handleScroll}
				ref={scrollAreaRef}
			>
				<div
					className="mx-auto min-h-full w-full max-w-3xl space-y-6 px-4 pt-2 sm:px-6 md:pt-6"
					style={{ paddingBottom: composerHeight + 24 }}
				>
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
			</div>

			<div
				className="pointer-events-none absolute inset-x-0 bottom-0"
				ref={composerRef}
			>
				<div className="pointer-events-auto mx-auto w-full max-w-3xl px-4 sm:px-6">
					<ChatComposer
						disabled={status !== "ready" || isLoadingReplay}
						isSubmitting={isSending}
						onSend={handleSend}
						onValueChange={setInput}
						value={input}
					/>
				</div>
			</div>
		</div>
	);
}
