import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import {
    Button,
    FieldError,
    Input,
    Label,
    LinkButton,
    Spinner,
    Surface,
    TextField,
    useThemeColor,
} from 'heroui-native';
import { AuthModeEnum } from '@/enums/authModeEnum';
import { useAuth } from '@/providers/authContext';

export default function AuthScreen() {
    const { login, register } = useAuth();
    const [mode, setMode] = useState<AuthModeEnum>(AuthModeEnum.LOGIN);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const accentForeground = useThemeColor('accent-foreground');
    const isLogin = mode === AuthModeEnum.LOGIN;

    const handleSubmit = async () => {
        setError(null);
        if (!email.trim() || password.length < 6) {
            setError('Enter a valid email and a password (6+ characters).');
            return;
        }

        setSubmitting(true);
        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await register(email, password);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Authentication failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <KeyboardAvoidingView
            className="flex-1 justify-center bg-background p-5"
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <Surface className="gap-4 rounded-2xl p-5">
                <View className="gap-1">
                    <Text className="text-2xl font-bold text-foreground">BLE Indoor Nav</Text>
                    <Text className="text-sm text-muted">
                        {isLogin ? 'Sign in to sync floorplans & logs' : 'Create an account'}
                    </Text>
                </View>

                <TextField isRequired isInvalid={Boolean(error && !email.trim())}>
                    <Label>Email</Label>
                    <Input
                        placeholder="Email"
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="email-address"
                        value={email}
                        onChangeText={setEmail}
                    />
                </TextField>

                <TextField isRequired isInvalid={Boolean(error && password.length < 6)}>
                    <Label>Password</Label>
                    <Input
                        placeholder="Password"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />
                    {error ? <FieldError>{error}</FieldError> : null}
                </TextField>

                <Button
                    className="mt-1"
                    onPress={handleSubmit}
                    isDisabled={submitting}
                >
                    {submitting ? (
                        <Spinner color={accentForeground} />
                    ) : (
                        <Button.Label>
                            {isLogin ? 'Log In' : 'Create Account'}
                        </Button.Label>
                    )}
                </Button>

                <LinkButton
                    className="mt-1 self-center"
                    onPress={() => {
                        setError(null);
                        setMode((prev) =>
                            prev === AuthModeEnum.LOGIN
                                ? AuthModeEnum.REGISTER
                                : AuthModeEnum.LOGIN,
                        );
                    }}
                >
                    <LinkButton.Label>
                        {isLogin
                            ? 'Need an account? Register'
                            : 'Already have an account? Log in'}
                    </LinkButton.Label>
                </LinkButton>
            </Surface>
        </KeyboardAvoidingView>
    );
}