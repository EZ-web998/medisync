import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Colors from '../constants/colors';
import { getMyRecords } from '../services/medicalRecordService';
import { downloadPrescriptionPdf } from '../services/medicalRecordService';
import MedicalRecordCard from '../components/MedicalRecordCard';
import LoadingSpinner from '../components/LoadingSpinner';

import { TouchableOpacity } from 'react-native';

export default function MedicalRecordsScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await getMyRecords();
      setRecords(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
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

  async function handleDownloadPdf(recordId) {
    try {
      await downloadPrescriptionPdf(recordId);
    } catch {
      Alert.alert('Erreur', 'Impossible de télécharger l\'ordonnance.');
    }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Dossier Médical</Text>
          <Text style={styles.subtitle}>Consultez vos comptes rendus et ordonnances</Text>
        </View>
        <TouchableOpacity style={styles.treatmentBtn} onPress={() => navigation.navigate('Treatments')}>
          <Ionicons name="medkit-outline" size={18} color={Colors.white} />
          <Text style={styles.treatmentBtnText}>Traitements</Text>
        </TouchableOpacity>
      </View>

      {records.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="document-text-outline" size={48} color={Colors.grayMedium} />
          <Text style={styles.emptyText}>Aucun dossier médical</Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <MedicalRecordCard record={item} onDownloadPdf={handleDownloadPdf} />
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
  },
  treatmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  treatmentBtnText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 13,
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
