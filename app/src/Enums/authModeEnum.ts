export const AuthModeEnum = {
    LOGIN: 'login',
    REGISTER: 'register',
} as const;

export type AuthModeEnum = (typeof AuthModeEnum)[keyof typeof AuthModeEnum];