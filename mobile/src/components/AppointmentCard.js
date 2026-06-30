import { View, Text, StyleSheet, TouchableOpacity, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import { formatDate, formatTime } from '../utils/formatDate';

const STATUS_CONFIG = {
  REQUESTED: { label: 'En attente', color: Colors.warning, icon: 'time-outline' },
  CONFIRMED: { label: 'Confirmé', color: Colors.success, icon: 'checkmark-circle-outline' },
  CANCELLED: { label: 'Annulé', color: Colors.danger, icon: 'close-circle-outline' },
};

function openMapsWithAddress(address) {
  const encoded = encodeURIComponent(address);
  const url = Platform.select({
    ios: `maps:?q=${encoded}`,
    android: `geo:0,0?q=${encoded}`,
    default: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
  });
  Linking.openURL(url);
}

export default function AppointmentCard({ appointment, onCancel }) {
  const status = STATUS_CONFIG[appointment.status];
  const isUpcoming = appointment.status !== 'CANCELLED' && new Date(appointment.startsAt) >= new Date();

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.doctorInfo}>
          <Ionicons name="medical-outline" size={20} color={Colors.primary} />
          <Text style={styles.doctorName}>{appointment.doctorName}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: status.color + '20' }]}>
          <Ionicons name={status.icon} size={14} color={status.color} />
          <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
        </View>
      </View>

      <Text style={styles.specialty}>{appointment.specialty}</Text>

      <View style={styles.row}>
        <Ionicons name="calendar-outline" size={16} color={Colors.gray} />
        <Text style={styles.detail}>{formatDate(appointment.startsAt)}</Text>
      </View>

      <View style={styles.row}>
        <Ionicons name="time-outline" size={16} color={Colors.gray} />
        <Text style={styles.detail}>
          {formatTime(appointment.startsAt)} ({appointment.durationMinutes} min)
        </Text>
      </View>

      {appointment.reason ? (
        <View style={styles.row}>
          <Ionicons name="document-text-outline" size={16} color={Colors.gray} />
          <Text style={styles.detail}>{appointment.reason}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {isUpcoming && appointment.location && (
          <TouchableOpacity
            style={styles.mapBtn}
            onPress={() => openMapsWithAddress(appointment.location)}
          >
            <Ionicons name="navigate-outline" size={16} color={Colors.primary} />
            <Text style={styles.mapText}>Itinéraire</Text>
          </TouchableOpacity>
        )}

        {appointment.status === 'REQUESTED' && onCancel && (
          <TouchableOpacity style={styles.cancelBtn} onPress={() => onCancel(appointment.id)}>
            <Text style={styles.cancelText}>Annuler</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  specialty: {
    fontSize: 14,
    color: Colors.primary,
    marginBottom: 10,
    marginLeft: 28,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  detail: {
    fontSize: 14,
    color: Colors.gray,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
  },
  mapText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.danger + '10',
  },
  cancelText: {
    color: Colors.danger,
    fontWeight: '600',
    fontSize: 14,
  },
});
