import { Link } from "@tanstack/react-router";
import type { ChatSession, SessionListVariant } from "../types";

export function SessionButton({
	isActive,
	session,
	variant = "desktop",
}: {
	isActive: boolean;
	session: ChatSession;
	variant?: SessionListVariant;
}) {
	const activeClass =
		"bg-zinc-200/80 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-100";
	const inactiveClass =
		"text-zinc-700 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800";
	const mobileInactiveClass =
		"bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300";
	const mobileActiveClass =
		"bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950";

	return (
		<Link
			className={
				variant === "mobile"
					? `block w-48 shrink-0 rounded-lg px-3 py-2 text-left transition active:scale-[0.99] ${
							isActive ? mobileActiveClass : mobileInactiveClass
						}`
					: `group block w-full rounded-lg px-3 py-2.5 text-left transition active:scale-[0.99] ${
							isActive ? activeClass : inactiveClass
						}`
			}
			params={{ sessionId: session.id }}
			to="/s/$sessionId"
		>
			<span className="block min-w-0 truncate text-sm">{session.title}</span>
		</Link>
	);
}
