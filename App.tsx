import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { SQLiteProvider } from 'expo-sqlite';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { initDatabase } from './src/database/db';

import ListaScreen from './src/screens/ListaScreen';
import FormularioScreen from './src/screens/FormularioScreen';



const Stack = createNativeStackNavigator()

export default function App() {
  const [dbLista, setDbLista] = useState(false)

  useEffect(() => {

    const preparaDb = async () => {

      await initDatabase();
      setDbLista(true)
    };
    preparaDb();
  }, [])

  if (!dbLista) {
    return (
      <View>
        <ActivityIndicator size="large" color="blue" />
        <Text>Cargando base de datos</Text>
      </View>
    );
  }
  return (
    <SQLiteProvider databaseName='MiniBaseDeDatos.db'>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name='Lista'
            component={ListaScreen}
            options={{ title: "Cazador de Sabores" }}
          />

          <Stack.Screen
            name='NuevoSabor'
            component={FormularioScreen}
            options={{ title: "Registrar" }}
          />
        </Stack.Navigator>
      </NavigationContainer>

    </SQLiteProvider>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
