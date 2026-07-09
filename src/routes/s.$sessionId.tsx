import { createFileRoute, redirect } from "@tanstack/react-router";
import { hasAuthSession } from "#/modules/auth";
import { AppShell, ChatThread } from "#/modules/chat";

export const Route = createFileRoute("/s/$sessionId")({
	beforeLoad: () => {
		if (!hasAuthSession()) {
			throw redirect({ to: "/login" });
		}
	},
	component: SessionPage,
});

function SessionPage() {
	const { sessionId } = Route.useParams();

	return (
		<AppShell activeSessionId={sessionId}>
			<ChatThread key={sessionId} sessionId={sessionId} />
		</AppShell>
	);
}
