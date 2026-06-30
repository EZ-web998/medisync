import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../constants/colors';
import DashboardScreen from '../screens/DashboardScreen';
import AppointmentsStack from './AppointmentsStack';
import MedicalStack from './MedicalStack';
import DocumentsScreen from '../screens/DocumentsScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Accueil: { focused: 'home', unfocused: 'home-outline' },
  RendezVous: { focused: 'calendar', unfocused: 'calendar-outline' },
  DossierMedical: { focused: 'document-text', unfocused: 'document-text-outline' },
  Documents: { focused: 'folder', unfocused: 'folder-outline' },
  Profil: { focused: 'person', unfocused: 'person-outline' },
};

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name];
          const iconName = focused ? icons.focused : icons.unfocused;
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray,
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen
        name="Accueil"
        component={DashboardScreen}
      />
      <Tab.Screen
        name="RendezVous"
        component={AppointmentsStack}
        options={{ tabBarLabel: 'RDV' }}
      />
      <Tab.Screen
        name="DossierMedical"
        component={MedicalStack}
        options={{ tabBarLabel: 'Dossier' }}
      />
      <Tab.Screen
        name="Documents"
        component={DocumentsScreen}
      />
      <Tab.Screen
        name="Profil"
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}
