import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Switch, ScrollView, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [notifRdv, setNotifRdv] = useState(true);
  const [notifMedic, setNotifMedic] = useState(true);
  const [showNotif, setShowNotif] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  function handleLogout() {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Non', style: 'cancel' },
        { text: 'Oui', onPress: logout },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Mon Profil</Text>

      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.fullName}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.role}>Patient</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.infoRow}>
          <Ionicons name="mail-outline" size={20} color={Colors.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={20} color={Colors.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Prénom</Text>
            <Text style={styles.infoValue}>{user?.firstName}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={20} color={Colors.primary} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Nom</Text>
            <Text style={styles.infoValue}>{user?.lastName}</Text>
          </View>
        </View>
      </View>

      {/* === NOTIFICATIONS === */}
      <View style={styles.card}>
        <TouchableOpacity style={styles.menuItem} onPress={() => setShowNotif(!showNotif)}>
          <Ionicons name="notifications-outline" size={20} color={Colors.black} />
          <Text style={styles.menuText}>Notifications</Text>
          <Ionicons name={showNotif ? 'chevron-down' : 'chevron-forward'} size={18} color={Colors.grayMedium} />
        </TouchableOpacity>

        {showNotif && (
          <View style={styles.subSection}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Rappels rendez-vous</Text>
                <Text style={styles.settingDesc}>24h et 1h avant chaque RDV</Text>
              </View>
              <Switch
                value={notifRdv}
                onValueChange={setNotifRdv}
                trackColor={{ true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Rappels médicaments</Text>
                <Text style={styles.settingDesc}>Alertes quotidiennes programmées</Text>
              </View>
              <Switch
                value={notifMedic}
                onValueChange={setNotifMedic}
                trackColor={{ true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
          </View>
        )}

        <View style={styles.divider} />

        {/* === SÉCURITÉ === */}
        <TouchableOpacity style={styles.menuItem} onPress={() => setShowSecurity(!showSecurity)}>
          <Ionicons name="shield-checkmark-outline" size={20} color={Colors.black} />
          <Text style={styles.menuText}>Sécurité</Text>
          <Ionicons name={showSecurity ? 'chevron-down' : 'chevron-forward'} size={18} color={Colors.grayMedium} />
        </TouchableOpacity>

        {showSecurity && (
          <View style={styles.subSection}>
            <View style={styles.securityItem}>
              <Ionicons name="lock-closed" size={16} color={Colors.success} />
              <Text style={styles.securityText}>Mot de passe sécurisé</Text>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
            </View>
            <View style={styles.securityItem}>
              <Ionicons name="key" size={16} color={Colors.success} />
              <Text style={styles.securityText}>Authentification JWT</Text>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
            </View>
            <View style={styles.securityItem}>
              <Ionicons name="finger-print" size={16} color={Colors.gray} />
              <Text style={styles.securityText}>Biométrie</Text>
              <Text style={styles.securityStatus}>Disponible</Text>
            </View>
            <View style={styles.securityItem}>
              <Ionicons name="phone-portrait" size={16} color={Colors.gray} />
              <Text style={styles.securityText}>2FA (TOTP)</Text>
              <Text style={styles.securityStatus}>Web uniquement</Text>
            </View>

            <TouchableOpacity
              style={styles.changePassBtn}
              onPress={() => Alert.alert('Modifier le mot de passe', 'Cette fonctionnalité est disponible depuis l\'espace web MediSync.')}
            >
              <Text style={styles.changePassText}>Modifier le mot de passe</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.divider} />

        {/* === AIDE === */}
        <TouchableOpacity style={styles.menuItem} onPress={() => setShowHelp(!showHelp)}>
          <Ionicons name="help-circle-outline" size={20} color={Colors.black} />
          <Text style={styles.menuText}>Aide</Text>
          <Ionicons name={showHelp ? 'chevron-down' : 'chevron-forward'} size={18} color={Colors.grayMedium} />
        </TouchableOpacity>

        {showHelp && (
          <View style={styles.subSection}>
            <TouchableOpacity
              style={styles.helpItem}
              onPress={() => Alert.alert(
                'À propos de MediSync',
                'MediSync est une application de gestion de cabinet médical.\n\nVersion : 1.0.0\nDéveloppé dans le cadre d\'un projet académique.\n\nFonctionnalités :\n• Prise de rendez-vous\n• Dossier médical\n• Suivi des traitements\n• Gestion des documents\n• Notifications et rappels'
              )}
            >
              <Ionicons name="information-circle-outline" size={18} color={Colors.primary} />
              <Text style={styles.helpText}>À propos de MediSync</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.helpItem}
              onPress={() => Alert.alert(
                'FAQ',
                '• Comment prendre un RDV ?\nAllez dans l\'onglet RDV → bouton + → choisissez médecin, date, créneau.\n\n• Comment voir mes ordonnances ?\nOnglet Dossier → vos comptes rendus avec bouton télécharger.\n\n• Comment ajouter un document ?\nOnglet Documents → bouton Ajouter → choisir PDF ou image.\n\n• Comment annuler un RDV ?\nOnglet RDV → sur le RDV en attente → bouton Annuler.'
              )}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={18} color={Colors.primary} />
              <Text style={styles.helpText}>Questions fréquentes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.helpItem}
              onPress={() => Linking.openURL('mailto:support@medisync.com?subject=Aide MediSync Mobile')}
            >
              <Ionicons name="mail-outline" size={18} color={Colors.primary} />
              <Text style={styles.helpText}>Contacter le support</Text>
            </TouchableOpacity>

            <View style={styles.versionBox}>
              <Text style={styles.versionText}>MediSync Mobile v1.0.0</Text>
              <Text style={styles.versionSub}>React Native + Expo SDK 56</Text>
            </View>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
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
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: 24,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 28,
  },
  fullName: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.black,
  },
  role: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '500',
    marginTop: 2,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.gray,
  },
  infoValue: {
    fontSize: 15,
    color: Colors.black,
    fontWeight: '500',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.grayLight,
    marginHorizontal: 14,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    color: Colors.black,
  },
  subSection: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.black,
  },
  settingDesc: {
    fontSize: 12,
    color: Colors.gray,
    marginTop: 2,
  },
  securityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  securityText: {
    flex: 1,
    fontSize: 14,
    color: Colors.black,
  },
  securityStatus: {
    fontSize: 12,
    color: Colors.gray,
    fontStyle: 'italic',
  },
  changePassBtn: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.grayLight,
    alignItems: 'center',
  },
  changePassText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  helpText: {
    fontSize: 14,
    color: Colors.black,
  },
  versionBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: Colors.grayLight,
    borderRadius: 8,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray,
  },
  versionSub: {
    fontSize: 11,
    color: Colors.grayMedium,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.danger + '10',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  logoutText: {
    color: Colors.danger,
    fontSize: 16,
    fontWeight: '600',
  },
});
