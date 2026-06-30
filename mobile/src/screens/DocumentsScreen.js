import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import Colors from '../constants/colors';
import { getMyDocuments, uploadDocument, downloadDocument, deleteDocument } from '../services/documentService';
import DocumentCard from '../components/DocumentCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DocumentsScreen() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await getMyDocuments();
      setDocuments(data.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)));
    } catch {
      setDocuments([]);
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

  async function handleUpload() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      if (file.size > 20 * 1024 * 1024) {
        Alert.alert('Erreur', 'La taille du fichier ne doit pas dépasser 20 Mo.');
        return;
      }

      setUploading(true);
      await uploadDocument(file.uri, file.name, file.mimeType, null);
      Alert.alert('Succès', 'Document téléversé avec succès.');
      loadData();
    } catch (error) {
      const msg = error?.message || 'Impossible de téléverser le document.';
      Alert.alert('Erreur', msg);
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(id, originalName) {
    try {
      await downloadDocument(id, originalName);
    } catch {
      Alert.alert('Erreur', 'Impossible de télécharger le document.');
    }
  }

  function handleDelete(id) {
    Alert.alert(
      'Supprimer',
      'Êtes-vous sûr de vouloir supprimer ce document ?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui, supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDocument(id);
              loadData();
            } catch {
              Alert.alert('Erreur', 'Impossible de supprimer le document.');
            }
          },
        },
      ]
    );
  }

  if (loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Mes Documents</Text>
          <Text style={styles.subtitle}>PDF, images, résultats d'analyses</Text>
        </View>
        <TouchableOpacity
          style={[styles.uploadBtn, uploading && { opacity: 0.6 }]}
          onPress={handleUpload}
          disabled={uploading}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={Colors.white} />
          <Text style={styles.uploadText}>{uploading ? '...' : 'Ajouter'}</Text>
        </TouchableOpacity>
      </View>

      {documents.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="folder-open-outline" size={48} color={Colors.grayMedium} />
          <Text style={styles.emptyText}>Aucun document</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={handleUpload}>
            <Text style={styles.emptyBtnText}>Téléverser un document</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={documents}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <DocumentCard
              document={item}
              onDownload={handleDownload}
              onDelete={handleDelete}
            />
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
  header: {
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
    fontSize: 13,
    color: Colors.gray,
    marginTop: 2,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  uploadText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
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
  emptyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  emptyBtnText: {
    color: Colors.white,
    fontWeight: '600',
  },
});
