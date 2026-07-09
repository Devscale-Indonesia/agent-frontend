import type { UIMessage } from "ai";
import {
	formatUnknown,
	getMessagePartKey,
	isToolPart,
	type MessagePart,
	type ToolPart,
} from "../utils";

export function ChatMessage({ message }: { message: UIMessage }) {
	const isUser = message.role === "user";

	return (
		<article className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
			<div
				className={`text-[15px] leading-7 ${
					isUser
						? "max-w-[min(82%,36rem)] rounded-3xl bg-zinc-100 px-5 py-3 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-100"
						: "w-full text-zinc-900 dark:text-zinc-100"
				}`}
			>
				{message.parts.map((part) => (
					<MessagePartView
						key={`${message.id}-${getMessagePartKey(part)}`}
						part={part}
					/>
				))}
			</div>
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
