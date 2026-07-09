import { createFileRoute } from "@tanstack/react-router";
import { PenLine } from "lucide-react";
import { ChatThread, SessionList, useSessions } from "#/modules/chat";

export const Route = createFileRoute("/")({ component: ChatPage });

function ChatPage() {
	const {
		sessions,
		activeSession,
		activeSessionId,
		setActiveSessionId,
		isLoading,
		isCreating,
		error,
		createSession,
	} = useSessions();

	return (
		<main className="min-h-dvh bg-[#f7f7f4] text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
			<div className="grid min-h-dvh md:grid-cols-[292px_minmax(0,1fr)]">
				<aside className="hidden border-zinc-200 bg-[#efeee9] md:flex md:min-h-dvh md:flex-col md:border-r dark:border-zinc-800 dark:bg-zinc-900">
					<div className="flex h-16 items-center px-4">
						<button
							className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
							disabled={isCreating}
							onClick={createSession}
							type="button"
						>
							<PenLine className="size-4" />
							New chat
						</button>
					</div>

					<div className="flex-1 overflow-y-auto px-3 pb-4">
						<p className="px-3 pb-2 text-xs font-medium text-zinc-500 dark:text-zinc-500">
							Recent
						</p>
						<SessionList
							activeSessionId={activeSessionId}
							isLoading={isLoading}
							onSelectSession={setActiveSessionId}
							sessions={sessions}
						/>
						{error && (
							<p className="px-3 pt-3 text-xs text-red-600 dark:text-red-400">
								{error}
							</p>
						)}
					</div>
				</aside>

				<section className="flex min-h-dvh min-w-0 flex-col">
					<header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 bg-[#f7f7f4]/90 px-4 backdrop-blur md:px-6 dark:border-zinc-800 dark:bg-zinc-950/90">
						<p className="min-w-0 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
							{activeSession?.title ?? "No active chat"}
						</p>
						<button
							className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
							disabled={isCreating}
							onClick={createSession}
							type="button"
						>
							<PenLine className="size-4" />
							New chat
						</button>
					</header>

					<div className="flex-1 overflow-y-auto">
						<div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 md:py-10">
							<div className="rounded-2xl border border-zinc-200 bg-white/70 p-4 shadow-sm shadow-zinc-200/60 md:hidden dark:border-zinc-800 dark:bg-zinc-900/70 dark:shadow-none">
								<p className="mb-3 text-sm font-semibold">Recent chats</p>
								<SessionList
									activeSessionId={activeSessionId}
									isLoading={isLoading}
									onSelectSession={setActiveSessionId}
									sessions={sessions.slice(0, 4)}
									variant="mobile"
								/>
								{error && (
									<p className="pt-3 text-xs text-red-600 dark:text-red-400">
										{error}
									</p>
								)}
							</div>

							{activeSessionId ? (
								<ChatThread key={activeSessionId} sessionId={activeSessionId} />
							) : (
								<div className="rounded-2xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:shadow-none">
									Create a new chat to start.
								</div>
							)}
						</div>
					</div>
				</section>
			</div>
		</main>
	);
}
