import { SendHorizontal } from "lucide-react";
import type { FormEvent } from "react";

type ChatComposerProps = {
	disabled?: boolean;
	isSubmitting?: boolean;
	onSend: (message: string) => void | Promise<void>;
	onValueChange: (value: string) => void;
	placeholder?: string;
	value: string;
};

export function ChatComposer({
	disabled = false,
	isSubmitting = false,
	onSend,
	onValueChange,
	placeholder = "Ask anything",
	value,
}: ChatComposerProps) {
	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		const message = value.trim();
		if (!message || disabled || isSubmitting) {
			return;
		}

		await onSend(message);
	}

	return (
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
					disabled={disabled || isSubmitting}
					id="chat-message"
					onChange={(event) => onValueChange(event.target.value)}
					placeholder={placeholder}
					rows={2}
					value={value}
				/>
				<div className="flex justify-end px-1 pb-1">
					<button
						className="inline-flex size-9 items-center justify-center rounded-full bg-zinc-950 text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
						disabled={!value.trim() || disabled || isSubmitting}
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
	);
}
