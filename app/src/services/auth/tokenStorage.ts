import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'auth_access_token';
const REFRESH_KEY = 'auth_refresh_token';

export const tokenStorage = {
    async readAccessToken(): Promise<string | null> {
        return SecureStore.getItemAsync(ACCESS_KEY);
    },
    async readRefreshToken(): Promise<string | null> {
        return SecureStore.getItemAsync(REFRESH_KEY);
    },
    async saveTokens(tokens: { accessToken: string; refreshToken: string }): Promise<void> {
        await Promise.all([
            SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken),
            SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken),
        ]);
    },
    async clearTokens(): Promise<void> {
        await Promise.all([
            SecureStore.deleteItemAsync(ACCESS_KEY),
            SecureStore.deleteItemAsync(REFRESH_KEY),
        ]);
    },
};