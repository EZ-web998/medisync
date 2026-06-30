import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import { getDoctors } from '../services/doctorService';
import { getAvailability, createAppointment } from '../services/appointmentService';
import { requestNotificationPermission, scheduleAppointmentReminders } from '../services/notificationService';

export default function BookAppointmentScreen({ navigation }) {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterLanguage, setFilterLanguage] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState(30);
  const [isForThirdParty, setIsForThirdParty] = useState(false);
  const [bookedForName, setBookedForName] = useState('');
  const [relation, setRelation] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    loadDoctors();
  }, [search]);

  useEffect(() => {
    applyFilters();
  }, [doctors, filterLocation, filterLanguage]);

  async function loadDoctors() {
    try {
      const data = await getDoctors(search);
      setDoctors(data);
    } catch {
      setDoctors([]);
    }
  }

  function applyFilters() {
    let result = [...doctors];
    if (filterLocation.trim()) {
      result = result.filter((d) =>
        d.location?.toLowerCase().includes(filterLocation.toLowerCase())
      );
    }
    if (filterLanguage.trim()) {
      result = result.filter((d) =>
        d.spokenLanguages?.toLowerCase().includes(filterLanguage.toLowerCase())
      );
    }
    setFilteredDoctors(result);
  }

  function getLocations() {
    const locs = [...new Set(doctors.map((d) => d.location).filter(Boolean))];
    return locs;
  }

  function getLanguages() {
    const langs = new Set();
    doctors.forEach((d) => {
      if (d.spokenLanguages) {
        d.spokenLanguages.split(',').forEach((l) => langs.add(l.trim()));
      }
    });
    return [...langs];
  }

  async function loadSlots() {
    if (!selectedDoctor || !selectedDate) return;
    try {
      const slots = await getAvailability(selectedDoctor.id, selectedDate);
      setAvailableSlots(slots);
    } catch {
      setAvailableSlots([]);
    }
  }

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      loadSlots();
    }
  }, [selectedDoctor, selectedDate]);

  function getTodayString() {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }

  async function handleSubmit() {
    if (!selectedDoctor || !selectedSlot || !reason.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    try {
      const newAppointment = await createAppointment({
        doctorId: selectedDoctor.id,
        startsAt: selectedSlot,
        durationMinutes: duration,
        reason: reason.trim(),
        bookedForName: isForThirdParty ? bookedForName.trim() : undefined,
        relation: isForThirdParty ? relation.trim() : undefined,
      });

      const granted = await requestNotificationPermission();
      if (granted) {
        await scheduleAppointmentReminders(newAppointment);
      }

      Alert.alert('Succès', 'Votre rendez-vous a été demandé avec succès !', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      const msg = error.response?.data?.message || 'Impossible de créer le rendez-vous.';
      Alert.alert('Erreur', msg);
    } finally {
      setLoading(false);
    }
  }

  function formatSlotTime(isoString) {
    return new Date(isoString).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.black} />
        </TouchableOpacity>
        <Text style={styles.title}>Prendre un rendez-vous</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.stepIndicator}>
        {[1, 2, 3].map((s) => (
          <View key={s} style={[styles.stepDot, step >= s && styles.stepDotActive]} />
        ))}
      </View>

      {step === 1 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Choisir un médecin</Text>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={20} color={Colors.gray} />
            <TextInput
              style={styles.searchInput}
              placeholder="Rechercher par nom ou spécialité..."
              placeholderTextColor={Colors.grayMedium}
              value={search}
              onChangeText={setSearch}
            />
            <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
              <Ionicons
                name={showFilters ? 'options' : 'options-outline'}
                size={22}
                color={showFilters ? Colors.primary : Colors.gray}
              />
            </TouchableOpacity>
          </View>

          {showFilters && (
            <View style={styles.filtersContainer}>
              <Text style={styles.filterLabel}>Localisation</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                <TouchableOpacity
                  style={[styles.filterChip, !filterLocation && styles.filterChipActive]}
                  onPress={() => setFilterLocation('')}
                >
                  <Text style={[styles.filterChipText, !filterLocation && styles.filterChipTextActive]}>Toutes</Text>
                </TouchableOpacity>
                {getLocations().map((loc) => (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.filterChip, filterLocation === loc && styles.filterChipActive]}
                    onPress={() => setFilterLocation(filterLocation === loc ? '' : loc)}
                  >
                    <Text style={[styles.filterChipText, filterLocation === loc && styles.filterChipTextActive]}>{loc}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.filterLabel}>Langue parlée</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                <TouchableOpacity
                  style={[styles.filterChip, !filterLanguage && styles.filterChipActive]}
                  onPress={() => setFilterLanguage('')}
                >
                  <Text style={[styles.filterChipText, !filterLanguage && styles.filterChipTextActive]}>Toutes</Text>
                </TouchableOpacity>
                {getLanguages().map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[styles.filterChip, filterLanguage === lang && styles.filterChipActive]}
                    onPress={() => setFilterLanguage(filterLanguage === lang ? '' : lang)}
                  >
                    <Text style={[styles.filterChipText, filterLanguage === lang && styles.filterChipTextActive]}>{lang}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {filteredDoctors.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={[styles.doctorCard, selectedDoctor?.id === doc.id && styles.doctorSelected]}
              onPress={() => { setSelectedDoctor(doc); setStep(2); }}
            >
              <View style={styles.doctorAvatar}>
                <Ionicons name="person" size={24} color={Colors.primary} />
              </View>
              <View style={styles.doctorInfo}>
                <Text style={styles.doctorName}>{doc.fullName}</Text>
                <Text style={styles.doctorSpecialty}>{doc.specialty}</Text>
                <Text style={styles.doctorMeta}>
                  {doc.location} - {doc.consultationFee}€
                </Text>
                {doc.spokenLanguages ? (
                  <Text style={styles.doctorLang}>
                    <Ionicons name="chatbubble-outline" size={11} color={Colors.gray} /> {doc.spokenLanguages}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.grayMedium} />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {step === 2 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Choisir la date et l'heure</Text>

          <TouchableOpacity style={styles.selectedDoc} onPress={() => setStep(1)}>
            <Ionicons name="medical" size={18} color={Colors.primary} />
            <Text style={styles.selectedDocText}>{selectedDoctor?.fullName}</Text>
            <Text style={styles.changeText}>Changer</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Date</Text>
          <TextInput
            style={styles.dateInput}
            placeholder="AAAA-MM-JJ (ex: 2026-06-15)"
            placeholderTextColor={Colors.grayMedium}
            value={selectedDate}
            onChangeText={(text) => {
              setSelectedDate(text);
              setSelectedSlot(null);
            }}
          />

          {availableSlots.length > 0 && (
            <>
              <Text style={styles.label}>Créneaux disponibles</Text>
              <View style={styles.slotsGrid}>
                {availableSlots.map((slot) => (
                  <TouchableOpacity
                    key={slot}
                    style={[styles.slotBtn, selectedSlot === slot && styles.slotSelected]}
                    onPress={() => { setSelectedSlot(slot); setStep(3); }}
                  >
                    <Text style={[styles.slotText, selectedSlot === slot && styles.slotTextSelected]}>
                      {formatSlotTime(slot)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {selectedDate.length === 10 && availableSlots.length === 0 && (
            <Text style={styles.noSlots}>Aucun créneau disponible pour cette date.</Text>
          )}
        </View>
      )}

      {step === 3 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Détails du rendez-vous</Text>

          <View style={styles.summary}>
            <Text style={styles.summaryLine}>
              <Ionicons name="medical" size={14} color={Colors.primary} /> {selectedDoctor?.fullName}
            </Text>
            <Text style={styles.summaryLine}>
              <Ionicons name="calendar" size={14} color={Colors.primary} /> {selectedDate} à {formatSlotTime(selectedSlot)}
            </Text>
          </View>

          <Text style={styles.label}>Motif de consultation *</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Décrivez le motif de votre visite..."
            placeholderTextColor={Colors.grayMedium}
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
          />

          <Text style={styles.label}>Durée</Text>
          <View style={styles.durationRow}>
            {[15, 30, 60].map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.durationBtn, duration === d && styles.durationActive]}
                onPress={() => setDuration(d)}
              >
                <Text style={[styles.durationText, duration === d && styles.durationTextActive]}>
                  {d} min
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.thirdPartyToggle}
            onPress={() => setIsForThirdParty(!isForThirdParty)}
          >
            <Ionicons
              name={isForThirdParty ? 'checkbox' : 'square-outline'}
              size={22}
              color={Colors.primary}
            />
            <Text style={styles.thirdPartyText}>Rendez-vous pour un tiers (enfant, personne dépendante)</Text>
          </TouchableOpacity>

          {isForThirdParty && (
            <View style={styles.thirdPartyFields}>
              <Text style={styles.label}>Nom complet du bénéficiaire *</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="Nom et prénom du patient"
                placeholderTextColor={Colors.grayMedium}
                value={bookedForName}
                onChangeText={setBookedForName}
              />
              <Text style={styles.label}>Lien de parenté *</Text>
              <View style={styles.durationRow}>
                {['Enfant', 'Conjoint', 'Parent', 'Autre'].map((r) => (
                  <TouchableOpacity
                    key={r}
                    style={[styles.durationBtn, relation === r && styles.durationActive]}
                    onPress={() => setRelation(r)}
                  >
                    <Text style={[styles.durationText, relation === r && styles.durationTextActive]}>
                      {r}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitBtn, loading && { opacity: 0.6 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.submitText}>
              {loading ? 'Envoi...' : 'Confirmer le rendez-vous'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backStep} onPress={() => setStep(2)}>
            <Text style={styles.backStepText}>Retour</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.black,
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  stepDot: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.grayMedium,
  },
  stepDotActive: {
    backgroundColor: Colors.primary,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.grayLight,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 46,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.black,
  },
  filtersContainer: {
    backgroundColor: Colors.grayLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 6,
    marginTop: 4,
  },
  filterScroll: {
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.white,
    marginRight: 8,
    borderWidth: 1,
    borderColor: Colors.grayMedium,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    color: Colors.gray,
  },
  filterChipTextActive: {
    color: Colors.white,
    fontWeight: '500',
  },
  doctorLang: {
    fontSize: 11,
    color: Colors.gray,
    marginTop: 2,
  },
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    backgroundColor: Colors.grayLight,
    marginBottom: 10,
  },
  doctorSelected: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  doctorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.black,
  },
  doctorSpecialty: {
    fontSize: 13,
    color: Colors.primary,
    marginTop: 2,
  },
  doctorMeta: {
    fontSize: 12,
    color: Colors.gray,
    marginTop: 2,
  },
  selectedDoc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  selectedDocText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  changeText: {
    fontSize: 13,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 8,
    marginTop: 12,
  },
  dateInput: {
    backgroundColor: Colors.grayLight,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
    fontSize: 15,
    color: Colors.black,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  slotBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.grayLight,
  },
  slotSelected: {
    backgroundColor: Colors.primary,
  },
  slotText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.black,
  },
  slotTextSelected: {
    color: Colors.white,
  },
  noSlots: {
    fontSize: 14,
    color: Colors.gray,
    textAlign: 'center',
    marginTop: 16,
  },
  summary: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    padding: 12,
    gap: 6,
    marginBottom: 12,
  },
  summaryLine: {
    fontSize: 14,
    color: Colors.primaryDark,
  },
  textArea: {
    backgroundColor: Colors.grayLight,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.black,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  durationRow: {
    flexDirection: 'row',
    gap: 10,
  },
  durationBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Colors.grayLight,
    alignItems: 'center',
  },
  durationActive: {
    backgroundColor: Colors.primary,
  },
  durationText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.black,
  },
  durationTextActive: {
    color: Colors.white,
  },
  thirdPartyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    paddingVertical: 8,
  },
  thirdPartyText: {
    fontSize: 14,
    color: Colors.black,
    flex: 1,
  },
  thirdPartyFields: {
    marginTop: 8,
    padding: 14,
    backgroundColor: Colors.grayLight,
    borderRadius: 12,
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  submitText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  backStep: {
    alignItems: 'center',
    marginTop: 16,
  },
  backStepText: {
    color: Colors.gray,
    fontSize: 14,
  },
});
