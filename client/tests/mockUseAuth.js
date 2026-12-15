// Test double for '@/auth/hooks/useAuth': state is set by the test through globalThis.__auth.
export const useAuth = () => globalThis.__auth;
export default useAuth;
