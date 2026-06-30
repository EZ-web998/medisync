import { Alert } from 'react-native';
import { File, Paths } from 'expo-file-system';
import api from './api';
import { getToken } from '../utils/storage';
import Config from '../constants/config';

export async function getMyDocuments() {
  const response = await api.get('/documents/me');
  return response.data;
}

export async function uploadDocument(fileUri, fileName, mimeType, description) {
  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    name: fileName || 'document',
    type: mimeType || 'application/octet-stream',
  });

  if (description) {
    formData.append('description', description);
  }

  const response = await api.post('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return response.data;
}

export async function downloadDocument(id, originalName) {
  const Sharing = require('expo-sharing');
  const token = await getToken();

  const destination = new File(Paths.cache, originalName);
  try {
    if (destination.exists) destination.delete();
  } catch {
    // Ignore si le fichier n'existe pas
  }

  const downloadTask = File.createDownloadTask(
    `${Config.API_URL}/documents/${id}/download`,
    destination,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const downloaded = await downloadTask.downloadAsync();

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(downloaded.uri);
  } else {
    Alert.alert('Succès', 'Document enregistré dans l\'appareil.');
  }
}

export async function deleteDocument(id) {
  await api.delete(`/documents/${id}`);
}
