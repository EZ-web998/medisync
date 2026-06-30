import { Alert } from 'react-native';
import { File, Paths } from 'expo-file-system';
import api from './api';
import { getToken } from '../utils/storage';
import Config from '../constants/config';

export async function getMyRecords() {
  const response = await api.get('/medical-records/me');
  return response.data;
}

export async function downloadPrescriptionPdf(recordId) {
  const Sharing = require('expo-sharing');
  const token = await getToken();

  const destination = new File(Paths.cache, `ordonnance_${recordId}.pdf`);
  try {
    if (destination.exists) destination.delete();
  } catch {
    // Ignore si le fichier n'existe pas
  }

  const downloadTask = File.createDownloadTask(
    `${Config.API_URL}/medical-records/${recordId}/pdf`,
    destination,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const downloaded = await downloadTask.downloadAsync();

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(downloaded.uri);
  } else {
    Alert.alert('Succès', 'Ordonnance enregistrée dans l\'appareil.');
  }
}
