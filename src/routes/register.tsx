import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { register, saveAuthSession } from "#/modules/auth";

export const Route = createFileRoute("/register")({ component: RegisterPage });

function RegisterPage() {
	const navigate = useNavigate();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError(null);
		setIsSubmitting(true);

		try {
			const auth = await register({
				email,
				password,
				name: name.trim() || undefined,
			});

			saveAuthSession(auth);
			await navigate({ to: "/" });
		} catch (err) {
			setError(
				err instanceof Error
					? err.message
					: "Authentication failed. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<main className="flex min-h-dvh bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-100">
			<section className="mx-auto flex w-full max-w-sm flex-col justify-center px-4 py-10">
				<Link
					className="mb-10 w-fit rounded-lg px-2 py-1 text-sm text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
					to="/"
				>
					Back to chat
				</Link>

				<div className="mb-8">
					<h1 className="text-3xl font-semibold tracking-tight">Register</h1>
					<p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
						Create an account to continue.
					</p>
				</div>

				<form className="space-y-5" onSubmit={handleSubmit}>
					<div className="space-y-2">
						<label className="text-sm font-medium" htmlFor="name">
							Name
						</label>
						<input
							autoComplete="name"
							className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-4 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100 dark:focus:ring-zinc-800"
							id="name"
							maxLength={100}
							onChange={(event) => setName(event.target.value)}
							placeholder="Your name"
							type="text"
							value={name}
						/>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-medium" htmlFor="email">
							Email
						</label>
						<input
							autoComplete="email"
							className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-4 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100 dark:focus:ring-zinc-800"
							id="email"
							onChange={(event) => setEmail(event.target.value)}
							placeholder="you@example.com"
							required
							type="email"
							value={email}
						/>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-medium" htmlFor="password">
							Password
						</label>
						<input
							autoComplete="new-password"
							className="h-11 w-full rounded-xl border border-zinc-300 bg-white px-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-4 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100 dark:focus:ring-zinc-800"
							id="password"
							maxLength={128}
							minLength={8}
							onChange={(event) => setPassword(event.target.value)}
							placeholder="Enter your password"
							required
							type="password"
							value={password}
						/>
						<p className="text-xs text-zinc-500 dark:text-zinc-400">
							Use at least 8 characters.
						</p>
					</div>

					{error && (
						<p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
							{error}
						</p>
					)}

					<button
						className="flex h-11 w-full items-center justify-center rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
						disabled={isSubmitting}
						type="submit"
					>
						{isSubmitting ? "Please wait..." : "Create account"}
					</button>
				</form>

				<p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
					Already have an account?{" "}
					<Link
						className="font-medium text-zinc-950 underline-offset-4 hover:underline dark:text-zinc-100"
						to="/login"
					>
						Log in
					</Link>
				</p>
			</section>
		</main>
	);
}
