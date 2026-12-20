import axios, { AxiosError } from 'axios';

const API_BASE_URL = 'https://api.github.com';
const REQUEST_TIMEOUT = 10000;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface ApiError {
  message: string;
  status?: number;
}

export const fetchGitHubUser = async (userId: number): Promise<GitHubUser> => {
  try {
    const response = await apiClient.get<GitHubUser>(`/users/${userId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      throw {
        message: axiosError.response?.statusText || axiosError.message || 'Network error occurred',
        status: axiosError.response?.status,
      } as ApiError;
    }
    throw {
      message: 'An unexpected error occurred',
    } as ApiError;
  }
};
