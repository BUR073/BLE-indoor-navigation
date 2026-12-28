import {ApiClientConfig} from "@/Interfaces/ApiClientConfig";
import {tokenStorage} from "@/services/auth/tokenStorage";

export class ApiClient {
    private refreshPromise: Promise<string | null> | null = null;
    private sessionExpiredFired = false;

    constructor(private readonly config: ApiClientConfig) {}

    resetSessionGuard(): void {
        this.sessionExpiredFired = false;
    }

    async request<T>(
        path: string,
        init: RequestInit = {},
        options: { auth?: boolean; retryOn401?: boolean } = {}
    ): Promise<T> {
        const useAuth = options.auth ?? true;
        const retryOn401 = options.retryOn401 ?? true;

        const buildHeaders = async (bearerToken?: string | null) => {
            const headers = new Headers(init.headers);
            headers.set('Accept', 'application/json');
            if (init.body && !headers.has('Content-Type')) {
                headers.set('Content-Type', 'application/json');
            }
            if (useAuth) {
                const token = bearerToken ?? (await tokenStorage.readAccessToken());
                if (token) headers.set('Authorization', `Bearer ${token}`);
            }
            return headers;
        };

        const res = await fetch(`${this.config.baseUrl}${path}`, {
            ...init,
            headers: await buildHeaders(),
        });

        if (res.status === 401 && useAuth && retryOn401) {
            const nextToken = await this.refreshAccessToken();
            if (nextToken) {
                const retryRes = await fetch(`${this.config.baseUrl}${path}`, {
                    ...init,
                    headers: await buildHeaders(nextToken),
                });
                return this.parseResponse<T>(retryRes);
            }
        }

        return this.parseResponse<T>(res);
    }

    private async refreshAccessToken(): Promise<string | null> {
        if (this.refreshPromise) return this.refreshPromise;

        this.refreshPromise = (async () => {
            const refreshToken = await tokenStorage.readRefreshToken();
            if (!refreshToken) {
                await this.expireSession();
                return null;
            }

            let res: Response;
            try {
                res = await fetch(`${this.config.baseUrl}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({ refresh_token: refreshToken }),
                });
            } catch {
                return null;
            }

            if (!res.ok) {
                await this.expireSession();
                return null;
            }

            const data = (await res.json()) as { access_token?: string; refresh_token?: string };
            if (!data.access_token || !data.refresh_token) {
                await this.expireSession();
                return null;
            }

            await tokenStorage.saveTokens({
                accessToken: data.access_token,
                refreshToken: data.refresh_token,
            });
            this.sessionExpiredFired = false;
            return data.access_token;
        })();

        try {
            return await this.refreshPromise;
        } finally {
            this.refreshPromise = null;
        }
    }

    private async expireSession(): Promise<void> {
        await tokenStorage.clearTokens();
        if (!this.sessionExpiredFired) {
            this.sessionExpiredFired = true;
            await this.config.onSessionExpired();
        }
    }

    private async parseResponse<T>(res: Response): Promise<T> {
        if (res.status === 204) return undefined as T;

        const text = await res.text();
        const payload = text ? JSON.parse(text) : null;

        if (!res.ok) {
            if (payload && typeof payload === 'object' && 'detail' in payload) {
                const detail = payload.detail;
                if (Array.isArray(detail)) {
                    const messages = detail
                        .map((item) =>
                            item && typeof item === 'object' && 'msg' in item
                                ? String(item.msg)
                                : String(item)
                        )
                        .filter(Boolean);
                    throw new Error(messages.join(', ') || `Request failed (${res.status})`);
                }
                throw new Error(String(detail));
            }
            throw new Error(`Request failed (${res.status})`);
        }

        return payload as T;
    }
}