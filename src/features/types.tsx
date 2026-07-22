// Matches your RegisterRequest in C#
export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

// Matches your LoginRequest in C#
export interface LoginRequest {
  username: string; // This handles either username or email now!
  password: string;
}

// Matches the Ok() response object from your C# AuthController
export interface AuthResponse {
  message: string;
  token: string;
  userId: string;
  hasCompletedOnboarding?: boolean;
  role?: 'user' | 'admin';
}
