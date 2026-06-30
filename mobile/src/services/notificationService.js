let Notifications = null;

try {
  Notifications = require('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
} catch {
  // expo-notifications non disponible dans cet environnement
}

export async function requestNotificationPermission() {
  if (!Notifications) return false;
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function scheduleAppointmentReminders(appointment) {
  if (!Notifications) return;
  try {
    const startsAt = new Date(appointment.startsAt);
    const now = new Date();

    const reminder24h = new Date(startsAt.getTime() - 24 * 60 * 60 * 1000);
    if (reminder24h > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Rappel RDV — demain',
          body: `RDV avec ${appointment.doctorName} demain à ${startsAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
        },
        trigger: { date: reminder24h },
      });
    }

    const reminder1h = new Date(startsAt.getTime() - 60 * 60 * 1000);
    if (reminder1h > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Rappel RDV — dans 1 heure',
          body: `RDV avec ${appointment.doctorName} dans 1 heure`,
        },
        trigger: { date: reminder1h },
      });
    }
  } catch {
    // Notifications non disponibles
  }
}

export async function scheduleMedicationReminder(medicationName, hour, minute) {
  if (!Notifications) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Rappel médicament',
        body: `Il est l'heure de prendre : ${medicationName}`,
      },
      trigger: {
        hour,
        minute,
        repeats: true,
      },
    });
  } catch {
    // Notifications non disponibles
  }
}

export async function cancelAllNotifications() {
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Silencieux
  }
}
