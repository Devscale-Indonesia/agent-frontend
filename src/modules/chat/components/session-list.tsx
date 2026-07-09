import type { ChatSession, SessionListVariant } from "../types";
import { SessionButton } from "./session-button";

export function SessionList({
	activeSessionId,
	sessions,
	variant = "desktop",
}: {
	activeSessionId: string | null;
	sessions: ChatSession[];
	variant?: SessionListVariant;
}) {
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
					session={session}
				/>
			))}
		</div>
	);
}
