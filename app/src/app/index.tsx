import { Text, View } from 'react-native';
import { Surface } from 'heroui-native';
import { useAuth } from '@/providers/authContext';
import { AppSidebar } from '@/components/sidebar/AppSidebar';

export default function HomeScreen() {
    const { user } = useAuth();

    return (
        <View className="flex-1 bg-background">
            <View className="flex-row items-center gap-3.5 border-b border-divider px-4 pb-3 pt-14">
                <AppSidebar />
                <Text className="text-lg font-bold text-foreground">
                    Indoor Navigation
                </Text>
            </View>

            <View className="flex-1 items-center justify-center p-5">
                <Surface className="w-full max-w-md rounded-2xl p-5">
                    <Text className="text-sm text-muted">
                        Signed in as {user?.email ?? 'Unknown user'}
                    </Text>
                </Surface>
            </View>
        </View>
    );
}