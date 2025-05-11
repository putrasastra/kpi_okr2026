import { API_URLS } from "@/lib/api-urls";
import axios from "axios";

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

export const loginService = async (
  credentials: LoginCredentials,
): Promise<AuthResponse> => {
  try {
    const response = await axios.post(
      `${API_URLS.BASE_URL}/open-api/v1/login`,
      credentials,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const errorMessage =
        error.response.data?.message ||
        error.response.data?.error?.message ||
        `Error status: ${error.response.status}`;
      throw new Error(errorMessage);
    }
    throw new Error("Login failed. Please try again later.");
  }
};

export const refreshTokenService = async (
  refreshToken: string,
): Promise<AuthResponse> => {
  try {
    const response = await axios.post(
      `${API_URLS.BASE_URL}/open-api/v1/refresh-token`,
      {
        refreshToken,
      },
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || "Failed to refresh token",
      );
    }
    throw new Error("Authentication error. Please login again.");
  }
};
