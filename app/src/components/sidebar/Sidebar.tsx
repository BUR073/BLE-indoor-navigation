import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, Text, View } from 'react-native';
import { Button, LinkButton, Separator } from 'heroui-native';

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
    const translateXRef = useRef(new Animated.Value(-DRAWER_WIDTH));

    useEffect(() => {
        const anim = translateXRef.current;
        if (!visible) {
            anim.setValue(-DRAWER_WIDTH);
            return;
        }

        Animated.timing(anim, {
            toValue: 0,
            duration: 220,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    const handleClose = () => {
        Animated.timing(translateXRef.current, {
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
            <Button
                key={item.label}
                variant={isDanger ? 'danger-soft' : 'ghost'}
                className="justify-start rounded-lg px-3 py-3"
                onPress={() => {
                    handleClose();
                    item.onPress();
                }}
            >
                <Button.Label
                    className={
                        isDanger
                            ? 'text-base font-semibold text-red-300'
                            : 'text-base font-medium text-slate-50'
                    }
                >
                    {item.label}
                </Button.Label>
            </Button>
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View className="flex-1 flex-row">
                <Animated.View
                    className="w-[270px] gap-5 bg-slate-900 px-[18px] pb-8 pt-[58px]"
                    style={{ transform: [{ translateX: translateXRef.current }] }}
                >
                    <View className="flex-row items-center justify-between">
                        <Text className="text-xl font-bold text-white">{title}</Text>
                        <LinkButton onPress={handleClose}>
                            <LinkButton.Label className="text-base font-semibold text-sky-400">
                                Done
                            </LinkButton.Label>
                        </LinkButton>
                    </View>

                    <View className="gap-1.5">{items.map(renderItem)}</View>

                    {footerItem ? (
                        <View className="mt-auto gap-3 pt-3">
                            <Separator className="bg-slate-400/20" />
                            {renderItem(footerItem)}
                        </View>
                    ) : null}
                </Animated.View>

                <Pressable
                    className="flex-1 bg-slate-900/45"
                    onPress={handleClose}
                />
            </View>
        </Modal>
    );
}