import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
	AppShell,
	ChatComposer,
	createChatSession,
	loadChatShellData,
	savePendingSessionMessage,
} from "#/modules/chat";
import { requireAuthSession } from "./-auth";

export const Route = createFileRoute("/")({
	beforeLoad: requireAuthSession,
	loader: ({ abortController }) => loadChatShellData(abortController.signal),
	component: NewChatPage,
});

function NewChatPage() {
	const navigate = useNavigate();
	const { sessions, sessionsError } = Route.useLoaderData();
	const [input, setInput] = useState("");
	const [isCreating, setIsCreating] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function startChat(message: string) {
		try {
			setError(null);
			setIsCreating(true);

			const session = await createChatSession();

			savePendingSessionMessage(session.id, message);
			setInput("");
			await navigate({
				to: "/s/$sessionId",
				params: { sessionId: session.id },
			});
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Could not create session.",
			);
		} finally {
			setIsCreating(false);
		}
	}

	return (
		<AppShell sessions={sessions} sessionsError={sessionsError}>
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
