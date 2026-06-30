import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import { formatDate } from '../utils/formatDate';

const TYPE_ICONS = {
  PDF: 'document-outline',
  JPG: 'image-outline',
  PNG: 'image-outline',
  DICOM: 'scan-outline',
};

export default function DocumentCard({ document, onDownload, onDelete }) {
  const icon = TYPE_ICONS[document.documentType] || 'document-outline';
  const sizeMB = (document.fileSize / (1024 * 1024)).toFixed(2);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Ionicons name={icon} size={28} color={Colors.primary} />
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{document.originalName}</Text>
          <Text style={styles.meta}>
            {document.documentType} - {sizeMB} Mo - {formatDate(document.uploadedAt)}
          </Text>
          {document.description && (
            <Text style={styles.desc} numberOfLines={1}>{document.description}</Text>
          )}
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onDownload(document.id, document.originalName)}>
          <Ionicons name="download-outline" size={20} color={Colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onDelete(document.id)}>
          <Ionicons name="trash-outline" size={20} color={Colors.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.black,
  },
  meta: {
    fontSize: 12,
    color: Colors.gray,
    marginTop: 2,
  },
  desc: {
    fontSize: 13,
    color: Colors.gray,
    marginTop: 2,
    fontStyle: 'italic',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 10,
  },
  actionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: Colors.grayLight,
  },
});
