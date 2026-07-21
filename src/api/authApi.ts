import axios from "axios";
import type { RegisterRequest, LoginRequest, AuthResponse } from "../features/types";

//Create a configured instance pointing to your C# local server port
const API = axios.create({
  baseURL: "http://localhost:5000/api/auth",
  headers: {
    "Content-Type": "application/json",
  },
});

export const authApi = {
  /**
   * Hits [HttpPost("register")]
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await API.post<AuthResponse>("/register", data);
    return response.data;
  },

  /**
   * Hits [HttpPost("login")]
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await API.post<AuthResponse>("/login", data);
    return response.data;
  },
};
