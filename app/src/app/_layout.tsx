import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, useRouter, useSegments } from 'expo-router';
import { HeroUINativeProvider } from 'heroui-native';
import { AuthProvider, useAuth } from '@/providers/authContext';
import '@/global.css';

function RootNavigator() {
    const { isAuthenticated, isLoading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;
        const inAuthRoute = segments[0] === 'auth';

        if (!isAuthenticated && !inAuthRoute) {
            router.replace('/auth');
        } else if (isAuthenticated && inAuthRoute) {
            router.replace('/');
        }
    }, [isAuthenticated, isLoading, segments, router]);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <HeroUINativeProvider>
                <AuthProvider>
                    <RootNavigator />
                </AuthProvider>
            </HeroUINativeProvider>
        </GestureHandlerRootView>
    );
}