import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { hasAuthSession } from "#/modules/auth";
import {
	AppShell,
	ChatComposer,
	savePendingSessionMessage,
	useSessions,
} from "#/modules/chat";

export const Route = createFileRoute("/")({
	beforeLoad: () => {
		if (!hasAuthSession()) {
			throw redirect({ to: "/login" });
		}
	},
	component: NewChatPage,
});

function NewChatPage() {
	const navigate = useNavigate();
	const [input, setInput] = useState("");
	const { createSession, isCreating, error } = useSessions();

	async function startChat(message: string) {
		const sessionId = await createSession();
		if (!sessionId) {
			return;
		}

		savePendingSessionMessage(sessionId, message);
		setInput("");
		await navigate({ to: "/s/$sessionId", params: { sessionId } });
	}

	return (
		<AppShell>
			<div className="flex min-h-0 flex-1 flex-col justify-end">
				<div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
					{error && (
						<p className="pb-2 text-sm text-red-600 dark:text-red-400">
							{error}
						</p>
					)}
					<ChatComposer
						disabled={isCreating}
						isSubmitting={isCreating}
						onSend={startChat}
						onValueChange={setInput}
						value={input}
					/>
				</div>
			</div>
		</AppShell>
	);
}
