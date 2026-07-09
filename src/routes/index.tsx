import { createFileRoute, Link } from "@tanstack/react-router";
import { PenLine } from "lucide-react";
import { hasAuthSession } from "#/modules/auth";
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
	const showAuthLinks = !hasAuthSession();

	return (
		<main className="min-h-dvh bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
			<div className="grid min-h-dvh md:grid-cols-[260px_minmax(0,1fr)]">
				<aside className="hidden border-zinc-200 bg-zinc-50 md:flex md:min-h-dvh md:flex-col md:border-r dark:border-zinc-800 dark:bg-zinc-900">
					<div className="flex h-14 items-center px-3">
						<button
							className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-200/70 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-100 dark:hover:bg-zinc-800"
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
							Chats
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
					<header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur md:px-6 dark:border-zinc-800 dark:bg-zinc-950/90">
						<p className="min-w-0 truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
							{activeSession?.title ?? "No active chat"}
						</p>
						<div className="flex items-center gap-2">
							{showAuthLinks && (
								<>
									<Link
										className="hidden rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 md:inline-flex dark:text-zinc-300 dark:hover:bg-zinc-900"
										to="/login"
									>
										Log in
									</Link>
									<Link
										className="hidden rounded-lg bg-zinc-950 px-3 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 md:inline-flex dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
										to="/register"
									>
										Register
									</Link>
								</>
							)}
							<button
								className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 md:hidden dark:text-zinc-100 dark:hover:bg-zinc-900"
								disabled={isCreating}
								onClick={createSession}
								type="button"
							>
								<PenLine className="size-4" />
								New chat
							</button>
						</div>
					</header>

					<div className="flex min-h-0 flex-1 flex-col">
						<div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-4 sm:px-6 md:pt-6">
							<div className="md:hidden">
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
								<div className="flex flex-1 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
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
