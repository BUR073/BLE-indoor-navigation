import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/providers/authContext';
import {AppSidebar} from "@/components/AppSidebar";


export default function HomeScreen() {
    const { user } = useAuth();

    return (
        <View style={styles.container}>
            <View style={styles.topBar}>
                <AppSidebar />
                <Text style={styles.topTitle}>Indoor Navigation</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.subtitle}>Signed in as {user?.email ?? 'Unknown user'}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingTop: 56,
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    topTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
    content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    subtitle: { fontSize: 15, color: '#475569' },
});