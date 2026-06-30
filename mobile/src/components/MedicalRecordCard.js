import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import { formatDate } from '../utils/formatDate';

export default function MedicalRecordCard({ record, onDownloadPdf }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="document-text" size={20} color={Colors.primary} />
        <Text style={styles.doctorName}>Dr. {record.doctorName}</Text>
        <Text style={styles.date}>{formatDate(record.createdAt)}</Text>
      </View>

      <Text style={styles.sectionTitle}>Compte rendu</Text>
      <Text style={styles.content} numberOfLines={4}>{record.report}</Text>

      {record.prescription && (
        <>
          <Text style={styles.sectionTitle}>Prescription</Text>
          <Text style={styles.content} numberOfLines={3}>{record.prescription}</Text>
          <TouchableOpacity style={styles.pdfBtn} onPress={() => onDownloadPdf(record.id)}>
            <Ionicons name="download-outline" size={16} color={Colors.white} />
            <Text style={styles.pdfBtnText}>Télécharger l'ordonnance</Text>
          </TouchableOpacity>
        </>
      )}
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
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  doctorName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.black,
    flex: 1,
  },
  date: {
    fontSize: 13,
    color: Colors.gray,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
    marginBottom: 4,
    marginTop: 8,
  },
  content: {
    fontSize: 14,
    color: Colors.gray,
    lineHeight: 20,
  },
  pdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  pdfBtnText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
});
