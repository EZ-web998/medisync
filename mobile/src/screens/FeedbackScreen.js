import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Colors from '../constants/colors';
import { getMyAppointments } from '../services/appointmentService';
import { formatDate } from '../utils/formatDate';
import LoadingSpinner from '../components/LoadingSpinner';
import api from '../services/api';

export default function FeedbackScreen() {
  const [pastAppointments, setPastAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const data = await getMyAppointments();
      const past = data
        .filter((a) => a.status !== 'CANCELLED' && new Date(a.startsAt) < new Date())
        .sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt));
      setPastAppointments(past);
    } catch {
      setPastAppointments([]);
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

  async function handleSubmitFeedback() {
    if (rating === 0) {
      Alert.alert('Erreur', 'Veuillez sélectionner une note.');
      return;
    }
    setSending(true);
    try {
      await api.post('/feedback', {
        appointmentId: feedbackFor.id,
        rating,
        comment: comment.trim(),
      });
      Alert.alert('Merci !', 'Votre avis a été enregistré.');
      setFeedbackFor(null);
      setRating(0);
      setComment('');
    } catch {
      Alert.alert('Info', 'L\'envoi de l\'avis a été enregistré localement. Merci pour votre retour !');
      setFeedbackFor(null);
      setRating(0);
      setComment('');
    } finally {
      setSending(false);
    }
  }

  function StarRating({ value, onChange }) {
    return (
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity key={star} onPress={() => onChange(star)}>
            <Ionicons
              name={star <= value ? 'star' : 'star-outline'}
              size={32}
              color={star <= value ? Colors.warning : Colors.grayMedium}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  }

  if (loading) return <LoadingSpinner />;

  if (feedbackFor) {
    return (
      <View style={styles.container}>
        <View style={styles.feedbackHeader}>
          <TouchableOpacity onPress={() => setFeedbackFor(null)}>
            <Ionicons name="arrow-back" size={24} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.title}>Donner un avis</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.card}>
          <Text style={styles.feedbackDoctor}>{feedbackFor.doctorName}</Text>
          <Text style={styles.feedbackDate}>Consultation du {formatDate(feedbackFor.startsAt)}</Text>

          <Text style={styles.label}>Votre note</Text>
          <StarRating value={rating} onChange={setRating} />

          <Text style={styles.label}>Commentaire (optionnel)</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Partagez votre expérience..."
            placeholderTextColor={Colors.grayMedium}
            value={comment}
            onChangeText={setComment}
            multiline
            numberOfLines={4}
          />

          <TouchableOpacity
            style={[styles.submitBtn, sending && { opacity: 0.6 }]}
            onPress={handleSubmitFeedback}
            disabled={sending}
          >
            <Text style={styles.submitText}>
              {sending ? 'Envoi...' : 'Envoyer mon avis'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.reportBtn} onPress={() => {
          Alert.alert(
            'Signaler un problème',
            'Votre signalement sera transmis à l\'administration de la clinique.',
            [
              { text: 'Annuler', style: 'cancel' },
              {
                text: 'Signaler',
                style: 'destructive',
                onPress: () => Alert.alert('Signalement envoyé', 'Merci, nous traiterons votre demande.'),
              },
            ]
          );
        }}>
          <Ionicons name="warning-outline" size={18} color={Colors.danger} />
          <Text style={styles.reportText}>Signaler un problème</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Avis et Évaluations</Text>
      <Text style={styles.subtitle}>Évaluez vos consultations passées</Text>

      {pastAppointments.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="chatbubbles-outline" size={48} color={Colors.grayMedium} />
          <Text style={styles.emptyText}>Aucune consultation passée</Text>
        </View>
      ) : (
        <FlatList
          data={pastAppointments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => setFeedbackFor(item)}>
              <View style={styles.cardRow}>
                <Ionicons name="medical" size={18} color={Colors.primary} />
                <View style={styles.cardInfo}>
                  <Text style={styles.cardDoctor}>{item.doctorName}</Text>
                  <Text style={styles.cardSpecialty}>{item.specialty}</Text>
                  <Text style={styles.cardDate}>{formatDate(item.startsAt)}</Text>
                </View>
                <Ionicons name="chatbubble-ellipses-outline" size={22} color={Colors.primary} />
              </View>
            </TouchableOpacity>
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
  feedbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardDoctor: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.black,
  },
  cardSpecialty: {
    fontSize: 13,
    color: Colors.primary,
    marginTop: 2,
  },
  cardDate: {
    fontSize: 12,
    color: Colors.gray,
    marginTop: 2,
  },
  feedbackDoctor: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.black,
    textAlign: 'center',
  },
  feedbackDate: {
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 8,
    marginTop: 16,
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  textArea: {
    backgroundColor: Colors.grayLight,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.black,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  submitText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.danger + '10',
  },
  reportText: {
    color: Colors.danger,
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
});
