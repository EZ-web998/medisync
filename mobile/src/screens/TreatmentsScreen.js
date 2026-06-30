import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Colors from '../constants/colors';
import { getMyRecords } from '../services/medicalRecordService';
import { scheduleMedicationReminder } from '../services/notificationService';
import { formatDate } from '../utils/formatDate';
import LoadingSpinner from '../components/LoadingSpinner';

export default function TreatmentsScreen() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reminderModal, setReminderModal] = useState(null);
  const [reminderHour, setReminderHour] = useState('08');
  const [reminderMinute, setReminderMinute] = useState('00');

  const loadData = useCallback(async () => {
    try {
      const data = await getMyRecords();
      const withPrescription = data
        .filter((r) => r.prescription)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setRecords(withPrescription);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadData();
    }, [loadData])
  );

  async function handleSetReminder() {
    if (!reminderModal) return;
    const h = parseInt(reminderHour, 10);
    const m = parseInt(reminderMinute, 10);
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
      Alert.alert('Erreur', 'Veuillez entrer une heure valide (00-23) et des minutes (00-59).');
      return;
    }
    try {
      await scheduleMedicationReminder(reminderModal, h, m);
      Alert.alert('Rappel activé', `Rappel quotidien à ${reminderHour}h${reminderMinute} pour : ${reminderModal}`);
      setReminderModal(null);
    } catch {
      Alert.alert('Erreur', 'Impossible de programmer le rappel.');
    }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Suivi des Traitements</Text>
      <Text style={styles.subtitle}>Vos prescriptions en cours et rappels médicaments</Text>

      {reminderModal && (
        <View style={styles.reminderCard}>
          <Text style={styles.reminderTitle}>Programmer un rappel quotidien</Text>
          <Text style={styles.reminderMed}>{reminderModal}</Text>
          <View style={styles.timeRow}>
            <TextInput
              style={styles.timeInput}
              value={reminderHour}
              onChangeText={setReminderHour}
              keyboardType="numeric"
              maxLength={2}
              placeholder="HH"
              placeholderTextColor={Colors.grayMedium}
            />
            <Text style={styles.timeSep}>:</Text>
            <TextInput
              style={styles.timeInput}
              value={reminderMinute}
              onChangeText={setReminderMinute}
              keyboardType="numeric"
              maxLength={2}
              placeholder="MM"
              placeholderTextColor={Colors.grayMedium}
            />
          </View>
          <View style={styles.reminderActions}>
            <TouchableOpacity style={styles.reminderCancel} onPress={() => setReminderModal(null)}>
              <Text style={styles.reminderCancelText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.reminderConfirm} onPress={handleSetReminder}>
              <Ionicons name="notifications" size={16} color={Colors.white} />
              <Text style={styles.reminderConfirmText}>Activer</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {records.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="medkit-outline" size={48} color={Colors.grayMedium} />
          <Text style={styles.emptyText}>Aucune prescription en cours</Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="medkit" size={18} color={Colors.primary} />
                <Text style={styles.doctorName}>Dr. {item.doctorName}</Text>
                <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
              </View>
              <Text style={styles.prescriptionLabel}>Prescription</Text>
              <Text style={styles.prescriptionText}>{item.prescription}</Text>
              <TouchableOpacity
                style={styles.reminderBtn}
                onPress={() => setReminderModal(item.prescription.split('\n')[0].substring(0, 50))}
              >
                <Ionicons name="alarm-outline" size={16} color={Colors.primary} />
                <Text style={styles.reminderBtnText}>Programmer un rappel</Text>
              </TouchableOpacity>
            </View>
          )}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.black,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.gray,
    marginTop: 4,
    marginBottom: 20,
  },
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  doctorName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.black,
    flex: 1,
  },
  date: {
    fontSize: 12,
    color: Colors.gray,
  },
  prescriptionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
  },
  prescriptionText: {
    fontSize: 14,
    color: Colors.gray,
    lineHeight: 20,
  },
  reminderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
  },
  reminderBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  reminderCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 18,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 6,
  },
  reminderMed: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  timeInput: {
    width: 60,
    height: 48,
    backgroundColor: Colors.grayLight,
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: Colors.black,
  },
  timeSep: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.black,
  },
  reminderActions: {
    flexDirection: 'row',
    gap: 10,
  },
  reminderCancel: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: Colors.grayLight,
  },
  reminderCancelText: {
    fontSize: 14,
    color: Colors.gray,
    fontWeight: '500',
  },
  reminderConfirm: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  reminderConfirmText: {
    fontSize: 14,
    color: Colors.white,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.gray,
  },
});
