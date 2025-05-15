export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  data: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user?: {
      name?: string;
      email?: string;
      role?: string;
    };
  };
  message?: string;
  success: boolean;
}