import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from 'heroui-native';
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
            <Button
                variant="ghost"
                isIconOnly
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Open menu"
                onPress={() => setOpen(true)}
            >
                <View className="h-[18px] w-6 justify-between py-[1px]">
                    <View className="h-[2.2px] w-full rounded-full bg-slate-900 dark:bg-slate-50" />
                    <View className="h-[2.2px] w-full rounded-full bg-slate-900 dark:bg-slate-50" />
                    <View className="h-[2.2px] w-full rounded-full bg-slate-900 dark:bg-slate-50" />
                </View>
            </Button>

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