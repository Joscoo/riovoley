import { createAuthSessionUseCases } from '../application/useCases/createAuthSessionUseCases';
import { SupabaseAuthSessionRepository } from '../infrastructure/repositories/supabaseAuthSessionRepository';

// Public navigation needs Auth, but rewards are only used after a successful login.
const gamificationGateway = {
  registerDailyLoginReward: async (payload) => {
    const { gamificationService } = await import('../../gamification/gamificationService');
    return gamificationService.registerDailyLoginReward(payload);
  },
};

export const createAuthSessionService = (repository = new SupabaseAuthSessionRepository()) => {
  const rewardEnabled = process.env.REACT_APP_ENABLE_DAILY_LOGIN_REWARD !== 'false';
  const useCases = createAuthSessionUseCases(repository, {
    gamificationService: rewardEnabled ? gamificationGateway : null,
  });

  const onAuthStateChange = (handler) => useCases.onAuthStateChangeUseCase.execute(handler);
  const getCurrentUser = () => useCases.getCurrentUserUseCase.execute();
  const checkFirstLogin = async (userId) => useCases.checkFirstLoginUseCase.execute({ userId });
  const getUserRole = (userId) => useCases.getUserRoleUseCase.execute({ userId });
  const updateLastLogin = async (authUser) => useCases.updateLastLoginUseCase.execute({ authUser });
  const checkLoginAllowed = async (email) => useCases.checkLoginAllowedUseCase.execute({ email });
  const recordLoginAttempt = async (email, success, errorCode = null) =>
    useCases.recordLoginAttemptUseCase.execute({ email, success, errorCode });
  const signIn = (email, password) => useCases.signInUseCase.execute({ email, password });
  const signOut = () => useCases.signOutUseCase.execute();
  const requestPasswordReset = (email, redirectTo) => useCases.requestPasswordResetUseCase.execute({ email, redirectTo });
  const exchangeCodeForSession = (code) => useCases.exchangeCodeForSessionUseCase.execute({ code });
  const setRecoverySession = (accessToken, refreshToken) =>
    useCases.setRecoverySessionUseCase.execute({ accessToken, refreshToken });
  const getSession = () => useCases.getSessionUseCase.execute();
  const verifyRecoveryToken = (tokenHash) => useCases.verifyRecoveryTokenUseCase.execute({ tokenHash });
  const updatePassword = (password) => useCases.updatePasswordUseCase.execute({ password });
  const markFirstLoginCompleted = (userId) => useCases.markFirstLoginCompletedUseCase.execute({ userId });

  return {
    onAuthStateChange,
    getCurrentUser,
    checkFirstLogin,
    getUserRole,
    updateLastLogin,
    checkLoginAllowed,
    recordLoginAttempt,
    signIn,
    signOut,
    requestPasswordReset,
    exchangeCodeForSession,
    setRecoverySession,
    getSession,
    verifyRecoveryToken,
    updatePassword,
    markFirstLoginCompleted,
  };
};
