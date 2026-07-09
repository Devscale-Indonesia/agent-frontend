import type { ChatSession, SessionListVariant } from "../types";
import { SessionButton } from "./session-button";

export function SessionList({
	activeSessionId,
	isLoading,
	onSelectSession,
	sessions,
	variant = "desktop",
}: {
	activeSessionId: string | null;
	isLoading: boolean;
	onSelectSession: (sessionId: string) => void;
	sessions: ChatSession[];
	variant?: SessionListVariant;
}) {
	if (isLoading) {
		return <p className="px-3 text-sm text-zinc-500">Loading sessions...</p>;
	}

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
						onClick={() => onSelectSession(session.id)}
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
					onClick={() => onSelectSession(session.id)}
					session={session}
				/>
			))}
		</div>
	);
}
