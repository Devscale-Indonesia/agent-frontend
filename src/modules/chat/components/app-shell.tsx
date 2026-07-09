import { Link } from "@tanstack/react-router";
import { PenLine } from "lucide-react";
import type { ReactNode } from "react";
import type { ChatSession } from "../types";
import { SessionList } from "./session-list";

type AppShellProps = {
	activeSessionId?: string | null;
	children: ReactNode;
	sessions: ChatSession[];
	sessionsError: string | null;
};

export function AppShell({
	activeSessionId = null,
	children,
	sessions,
	sessionsError,
}: AppShellProps) {
	const activeSession =
		sessions.find((session) => session.id === activeSessionId) ?? null;

	return (
		<main className="h-screen overflow-hidden bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
			<div className="grid h-full min-h-0 md:grid-cols-[260px_minmax(0,1fr)]">
				<aside className="hidden h-full min-h-0 border-zinc-200 bg-zinc-50 md:flex md:flex-col md:border-r dark:border-zinc-800 dark:bg-zinc-900">
					<div className="flex h-14 shrink-0 items-center px-3">
						<Link
							className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-200/70 active:scale-[0.99] dark:text-zinc-100 dark:hover:bg-zinc-800"
							to="/"
						>
							<PenLine className="size-4" />
							New chat
						</Link>
					</div>

					<div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
						<p className="px-3 pb-2 text-xs font-medium text-zinc-500 dark:text-zinc-500">
							Chats
						</p>
						<SessionList
							activeSessionId={activeSessionId}
							sessions={sessions}
						/>
						{sessionsError && (
							<p className="px-3 pt-3 text-xs text-red-600 dark:text-red-400">
								{sessionsError}
							</p>
						)}
					</div>
				</aside>

				<section className="flex h-full min-h-0 min-w-0 flex-col">
					<header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur md:px-6 dark:border-zinc-800 dark:bg-zinc-950/90">
						<p className="min-w-0 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
							{activeSession?.title ?? "New chat"}
						</p>
						<Link
							className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 active:scale-[0.98] md:hidden dark:text-zinc-100 dark:hover:bg-zinc-900"
							to="/"
						>
							<PenLine className="size-4" />
							New chat
						</Link>
					</header>

					<div className="flex min-h-0 flex-1 flex-col">
						<div className="mx-auto w-full max-w-3xl shrink-0 px-4 pt-4 sm:px-6 md:hidden">
							<SessionList
								activeSessionId={activeSessionId}
								sessions={sessions.slice(0, 4)}
								variant="mobile"
							/>
							{sessionsError && (
								<p className="pt-3 text-xs text-red-600 dark:text-red-400">
									{sessionsError}
								</p>
							)}
						</div>

						{children}
					</div>
				</section>
			</div>
		</main>
	);
}
