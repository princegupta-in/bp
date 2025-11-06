// Auth service to manage authentication state and tokens

export interface User {
  id: string;
  email: string;
  role: 'patient' | 'doctor';
  fullName?: string;
  doctorName?: string;
  name?: string;
  [key: string]: any;
}

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export const authService = {
  // Save token to localStorage
  setToken: (token: string) => {
    localStorage.setItem(TOKEN_KEY, token);
  },

  // Get token from localStorage
  getToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Remove token from localStorage
  removeToken: () => {
    localStorage.removeItem(TOKEN_KEY);
  },

  // Save user data to localStorage
  setUser: (user: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  // Get user data from localStorage
  getUser: (): User | null => {
    const userStr = localStorage.getItem(USER_KEY);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  // Remove user data from localStorage
  removeUser: () => {
    localStorage.removeItem(USER_KEY);
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!authService.getToken();
  },

  // Clear all auth data
  clearAuth: () => {
    authService.removeToken();
    authService.removeUser();
  },

  // Login helper - saves token and user
  login: (token: string, user: User) => {
    authService.setToken(token);
    authService.setUser(user);
  },

  // Logout helper - clears all auth data
  logout: () => {
    authService.clearAuth();
  },
};

