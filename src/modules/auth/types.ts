export type LoginPayload = {
	email: string;
	password: string;
};

export type RegisterPayload = LoginPayload & {
	name?: string;
};

export type AuthUser = {
	id: string;
	email: string;
	name: string | null;
	created_at: string;
	is_active: boolean;
};

export type AuthResponse = {
	access_token: string;
	token_type: "bearer";
	expires_in: number;
	user: AuthUser;
};
