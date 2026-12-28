export interface ApiClientConfig {
    baseUrl: string;
    onSessionExpired: () => Promise<void> | void;
}
