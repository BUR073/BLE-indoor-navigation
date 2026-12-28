import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/providers/authContext';
import { Sidebar, type SidebarItem } from './Sidebar';

interface AppSidebarProps {
    title?: string;
}

export function AppSidebar({ title = 'BLE Nav' }: AppSidebarProps) {
    const [open, setOpen] = useState(false);
    const { logout } = useAuth();
    const router = useRouter();

    const items: SidebarItem[] = [
        { label: 'Map / Scan', onPress: () => router.push('/') },
        { label: 'Beacons', onPress: () => {} }, // Replace when /beacons exists
    ];

    return (
        <>
            <Pressable
                onPress={() => setOpen(true)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Open menu"
            >
                <View style={styles.burger}>
                    <View style={styles.burgerLine} />
                    <View style={styles.burgerLine} />
                    <View style={styles.burgerLine} />
                </View>
            </Pressable>

            <Sidebar
                visible={open}
                onClose={() => setOpen(false)}
                title={title}
                items={items}
                footerItem={{
                    label: 'Log Out',
                    variant: 'danger',
                    onPress: logout,
                }}
            />
        </>
    );
}

const styles = StyleSheet.create({
    burger: {
        width: 24,
        height: 18,
        justifyContent: 'space-between',
        paddingVertical: 1,
    },
    burgerLine: {
        height: 2.2,
        width: '100%',
        borderRadius: 2,
        backgroundColor: '#0f172a',
    },
});