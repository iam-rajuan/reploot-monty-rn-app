import { Image } from "expo-image";
import { Bell } from "lucide-react-native";
import React from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";

interface CustomHeaderRightProps {
  rightContent?: React.ReactNode;
  showNotifications: boolean;
  handleNotificationsPress: () => void;
  hasUnreadNotifications: boolean;
  showAvatar: boolean;
  handleAvatarPress: () => void;
  activeAvatar: any;
}

export const CustomHeaderRight = ({
  rightContent,
  showNotifications,
  handleNotificationsPress,
  hasUnreadNotifications,
  showAvatar,
  handleAvatarPress,
  activeAvatar,
}: CustomHeaderRightProps) => {
  if (rightContent) return <>{rightContent}</>;

  return (
    <View style={styles.headerRightRow}>
      {showNotifications && (
        <Pressable
          onPress={handleNotificationsPress}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Notifications"
        >
          <Bell size={21} color="#C4C9D6" />
          {hasUnreadNotifications && (
            <View style={styles.notificationDot} />
          )}
        </Pressable>
      )}

      {showAvatar && (
        <Pressable
          onPress={handleAvatarPress}
          style={styles.avatarContainer}
          accessibilityRole="button"
          accessibilityLabel="User profile"
        >
          <Image cachePolicy="memory-disk"
            source={
              typeof activeAvatar === "string"
                ? { uri: activeAvatar }
                : activeAvatar
            }
            style={styles.avatarImage}
            contentFit="cover"
            transition={150}
          />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    ...(Platform.OS === "web"
      ? ({ outlineStyle: "none", outlineWidth: 0 } as any)
      : {}),
  },
  notificationDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#44EAC3",
  },
  avatarContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: "#44EAC3",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    ...(Platform.OS === "web"
      ? ({ outlineStyle: "none", outlineWidth: 0 } as any)
      : {}),
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  pressedOpacity: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
});
