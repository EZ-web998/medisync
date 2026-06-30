import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MedicalRecordsScreen from '../screens/MedicalRecordsScreen';
import TreatmentsScreen from '../screens/TreatmentsScreen';

const Stack = createNativeStackNavigator();

export default function MedicalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MedicalRecordsList" component={MedicalRecordsScreen} />
      <Stack.Screen name="Treatments" component={TreatmentsScreen} />
    </Stack.Navigator>
  );
}
