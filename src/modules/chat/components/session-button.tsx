import type { ChatSession, SessionListVariant } from "../types";

export function SessionButton({
	isActive,
	onClick,
	session,
	variant = "desktop",
}: {
	isActive: boolean;
	onClick: () => void;
	session: ChatSession;
	variant?: SessionListVariant;
}) {
	const activeClass =
		"bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950";
	const inactiveClass =
		"text-zinc-700 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800";
	const mobileInactiveClass =
		"border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300";
	const mobileActiveClass =
		"border-zinc-950 bg-zinc-950 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950";

	return (
		<button
			className={
				variant === "mobile"
					? `w-52 shrink-0 rounded-xl border px-3 py-3 text-left transition active:scale-[0.99] ${
							isActive ? mobileActiveClass : mobileInactiveClass
						}`
					: `group w-full rounded-lg px-3 py-2.5 text-left transition active:scale-[0.99] ${
							isActive ? activeClass : inactiveClass
						}`
			}
			onClick={onClick}
			type="button"
		>
			<span className="flex items-start justify-between gap-3">
				<span className="block min-w-0 truncate text-sm font-medium">
					{session.title}
				</span>
				<span
					className={`shrink-0 text-[11px] ${
						isActive ? "text-zinc-300 dark:text-zinc-700" : "text-zinc-500"
					}`}
				>
					{session.createdAt}
				</span>
			</span>
		</button>
	);
}
