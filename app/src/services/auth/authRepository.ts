import { ApiClient } from '../ApiClient';
import { tokenStorage } from './tokenStorage';
import { UserProfile } from "@/Interfaces/UserProfile";
import { TokenPairResponse } from "@/Interfaces/TokenPairResponse";

export class AuthRepository {
    constructor(private readonly api: ApiClient) {}

    async register(params: { email: string; password: string }): Promise<void> {
        const data = await this.api.request<TokenPairResponse>(
            '/auth/register',
            { method: 'POST', body: JSON.stringify(params) },
            { auth: false, retryOn401: false }
        );
        await this.saveTokens(data);
        this.api.resetSessionGuard();
    }

    async login(params: { email: string; password: string }): Promise<void> {
        const data = await this.api.request<TokenPairResponse>(
            '/auth/login',
            { method: 'POST', body: JSON.stringify(params) },
            { auth: false, retryOn401: false }
        );
        await this.saveTokens(data);
        this.api.resetSessionGuard();
    }

    async me(): Promise<UserProfile> {
        return this.api.request<UserProfile>('/users/me', { method: 'GET' });
    }

    async logout(): Promise<void> {
        const refreshToken = await tokenStorage.readRefreshToken();
        if (refreshToken) {
            try {
                await this.api.request<void>(
                    '/auth/logout',
                    { method: 'POST', body: JSON.stringify({ refresh_token: refreshToken }) },
                    { auth: false, retryOn401: false }
                );
            } catch {
                // Keep clearing local tokens if offline or server unreachable.
            }
        }
        await tokenStorage.clearTokens();
    }

    private async saveTokens(data: TokenPairResponse): Promise<void> {
        if (!data?.access_token || !data?.refresh_token) {
            throw new Error('Missing tokens in auth response');
        }
        await tokenStorage.saveTokens({
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
        });
    }
}