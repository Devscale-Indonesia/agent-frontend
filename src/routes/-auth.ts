import { redirect } from "@tanstack/react-router";
import { hasAuthSession } from "#/modules/auth";

export function requireAuthSession() {
	if (!hasAuthSession()) {
		throw redirect({ to: "/login" });
	}
}
