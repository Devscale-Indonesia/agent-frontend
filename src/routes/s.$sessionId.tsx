import { createFileRoute } from "@tanstack/react-router";
import { AppShell, ChatThread, loadSessionRouteData } from "#/modules/chat";
import { requireAuthSession } from "./-auth";

export const Route = createFileRoute("/s/$sessionId")({
	beforeLoad: requireAuthSession,
	loader: ({ abortController, params }) =>
		loadSessionRouteData(params.sessionId, abortController.signal),
	component: SessionPage,
});

function SessionPage() {
	const { sessionId } = Route.useParams();
	const { messages, replayError, sessions, sessionsError } =
		Route.useLoaderData();

	return (
		<AppShell
			activeSessionId={sessionId}
			sessions={sessions}
			sessionsError={sessionsError}
		>
			<ChatThread
				initialMessages={messages}
				key={sessionId}
				replayError={replayError}
				sessionId={sessionId}
			/>
		</AppShell>
	);
}
