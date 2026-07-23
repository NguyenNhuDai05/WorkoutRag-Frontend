import { useState } from 'react';

import { authApi } from '@/features/auth/api/authApi';
import type { LoginResponse } from '@/features/auth/types';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/shared/api/apiError';
import { getJwtOnboardingStatus } from '@/shared/lib/jwt';

type AuthFormMessages = {
  missingToken: string;
  registrationSuccess: string;
  requestError: string;
};

type AuthFormOptions = {
  messages: AuthFormMessages;
  onAuthenticated: (role: LoginResponse['role']) => void;
};

export function useAuthForm({
  messages,
  onAuthenticated,
}: AuthFormOptions) {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        const response = await authApi.login({ username, password });
        if (!response.token) {
          setError(messages.missingToken);
          return;
        }

        const completed =
          response.hasCompletedOnboarding ??
          getJwtOnboardingStatus(response.token);
        login(response.token, completed, response.role);
        onAuthenticated(response.role);
        return;
      }

      const response = await authApi.register({
        username,
        email,
        password,
      });
      setSuccess(response.message || messages.registrationSuccess);
      setPassword('');
      setIsLogin(true);
    } catch (caughtError) {
      setError(getApiErrorMessage(caughtError, messages.requestError));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((current) => !current);
    setError(null);
    setSuccess(null);
    setPassword('');
    setShowPassword(false);
  };

  return {
    isLogin,
    username,
    setUsername,
    email,
    setEmail,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    isLoading,
    error,
    success,
    submit,
    toggleMode,
  };
}
