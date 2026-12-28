import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export interface SidebarItem {
    label: string;
    onPress: () => void;
    variant?: 'default' | 'danger';
}

interface SidebarProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    items: SidebarItem[];
    footerItem?: SidebarItem;
}

const DRAWER_WIDTH = 270;

export function Sidebar({
                            visible,
                            onClose,
                            title = 'BLE Nav',
                            items,
                            footerItem,
                        }: SidebarProps) {
    const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

    useEffect(() => {
        if (!visible) {
            translateX.setValue(-DRAWER_WIDTH);
            return;
        }

        Animated.timing(translateX, {
            toValue: 0,
            duration: 220,
            useNativeDriver: true,
        }).start();
    }, [visible, translateX]);

    const handleClose = () => {
        Animated.timing(translateX, {
            toValue: -DRAWER_WIDTH,
            duration: 180,
            useNativeDriver: true,
        }).start(({ finished }) => {
            if (finished) onClose();
        });
    };

    const renderItem = (item: SidebarItem) => {
        const isDanger = item.variant === 'danger';
        return (
            <Pressable
                key={item.label}
                style={[styles.item, isDanger && styles.dangerItem]}
                onPress={() => {
                    handleClose();
                    item.onPress();
                }}
            >
                <Text style={[styles.itemText, isDanger && styles.dangerText]}>
                    {item.label}
                </Text>
            </Pressable>
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <Animated.View style={[styles.panel, { transform: [{ translateX }] }]}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{title}</Text>
                        <Pressable onPress={handleClose} hitSlop={10}>
                            <Text style={styles.closeText}>Done</Text>
                        </Pressable>
                    </View>

                    <View style={styles.list}>{items.map(renderItem)}</View>

                    {footerItem ? (
                        <View style={styles.footer}>{renderItem(footerItem)}</View>
                    ) : null}
                </Animated.View>

                <Pressable style={styles.backdrop} onPress={handleClose} />
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        flexDirection: 'row',
    },
    panel: {
        width: DRAWER_WIDTH,
        backgroundColor: '#0f172a',
        paddingTop: 58,
        paddingHorizontal: 18,
        paddingBottom: 32,
        gap: 20,
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    closeText: {
        color: '#38bdf8',
        fontSize: 16,
        fontWeight: '600',
    },
    list: {
        gap: 6,
    },
    footer: {
        marginTop: 'auto',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(148, 163, 184, 0.2)',
    },
    item: {
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    dangerItem: {
        backgroundColor: 'rgba(185, 28, 28, 0.2)',
    },
    itemText: {
        color: '#f8fafc',
        fontSize: 16,
        fontWeight: '500',
    },
    dangerText: {
        color: '#fca5a5',
        fontWeight: '600',
    },
});