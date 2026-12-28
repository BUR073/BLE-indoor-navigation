import { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { AuthModeEnum } from '@/Enums/authModeEnum';
import { useAuth } from '@/providers/authContext';

export default function AuthScreen() {
    const { login, register } = useAuth();
    const [mode, setMode] = useState<AuthModeEnum>(AuthModeEnum.LOGIN);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        setError(null);
        if (!email.trim() || password.length < 6) {
            setError('Enter a valid email and a password (6+ characters).');
            return;
        }

        setSubmitting(true);
        try {
            if (mode === AuthModeEnum.LOGIN) {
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
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.card}>
                <Text style={styles.title}>BLE Indoor Nav</Text>
                <Text style={styles.subtitle}>
                    {mode === 'login' ? 'Sign in to sync floorplans & logs' : 'Create an account'}
                </Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />

                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <Pressable style={styles.button} onPress={handleSubmit} disabled={submitting}>
                    {submitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>
                            {mode === 'login' ? 'Log In' : 'Create Account'}
                        </Text>
                    )}
                </Pressable>

                <Pressable
                    style={styles.switchBtn}
                    onPress={() => {
                        setError(null);
                        setMode((prev) => (prev === 'login' ? 'register' : 'login'));
                    }}
                >
                    <Text style={styles.switchText}>
                        {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Log in'}
                    </Text>
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f4f6f8' },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 20, gap: 12 },
    title: { fontSize: 24, fontWeight: '700' },
    subtitle: { fontSize: 14, color: '#555', marginBottom: 4 },
    input: {
        borderWidth: 1,
        borderColor: '#d0d7de',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    button: {
        backgroundColor: '#0f172a',
        borderRadius: 8,
        paddingVertical: 12,
        alignItems: 'center',
        marginTop: 4,
    },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    error: { color: '#b91c1c', fontSize: 13 },
    switchBtn: { alignItems: 'center', marginTop: 6 },
    switchText: { color: '#0f172a', fontWeight: '500' },
});