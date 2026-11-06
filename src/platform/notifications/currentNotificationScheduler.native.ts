import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { createExpoPrayerNotificationScheduler } from './expoPrayerNotificationScheduler';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const notificationScheduler = createExpoPrayerNotificationScheduler({
  getPermissionsAsync: Notifications.getPermissionsAsync,
  requestPermissionsAsync: Notifications.requestPermissionsAsync,
  getAllScheduledNotificationsAsync: Notifications.getAllScheduledNotificationsAsync,
  scheduleNotificationAsync: Notifications.scheduleNotificationAsync,
  cancelScheduledNotificationAsync: Notifications.cancelScheduledNotificationAsync,
  async prepare() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('prayer-reminders', {
        name: 'Gebetszeiten',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'default',
      });
    }
  },
});
