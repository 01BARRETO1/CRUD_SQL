import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker'
import { useSQLiteContext } from 'expo-sqlite';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function FormularioScreen({ navigation, route }: any) {

    // Extraemos los parmetros de forma segura (usando ? por si estan vacios)
    const idEdicion = route.params?.id;
    const tituloEdicion = route.params?.tituloActual || '';
    const califEdicion = route.params?.calificacionActual?.toString() || '';
    const comenEdicion = route.params?.comentariosActuales || '';
    // Inicializamos los estados con esos valores (Estan vacios si estamos creando uno nuevo)
    const [titulo, setTitulo] = useState(tituloEdicion);
    const [calificacion, setCalificacion] = useState(califEdicion);
    const [comentarios, setComentarios] = useState(comenEdicion);

    const db = useSQLiteContext();

    const fotoEdicion = route.params?.fotoActual || '';
    const [fotoPreview, setFotoPreview] = useState(fotoEdicion);

    const abrirCamara = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') return Alert.alert('Error', 'Permiso denegado')

        const result = await ImagePicker.launchCameraAsync({
            base64: true,
            quality: 0.3
        })

        if (!result.canceled && result.assets[0].base64) {
            setFotoPreview(result.assets[0].base64)
        }

    }



    const guardarSabor = async () => {
        if (!titulo || !fotoPreview || !calificacion) {
            return Alert.alert('Error', 'Campos requeridos vacios')
        }

        const fechaActual = new Date().toLocaleDateString();

        try {

            if (idEdicion != null) {
                await db.runAsync(
                    'UPDATE registros SET titulo =?, calificacion=?, comentarios=?, fotobase64=? WHERE id = ?',
                    [titulo, calificacion, comentarios, fotoPreview, idEdicion]
                );
                Alert.alert('Éxito', 'Sabor actualizado correctamente');
            } else {
                await db.runAsync(
                    'INSERT INTO registros(titulo, calificacion, comentarios, fotoBase64, fecha) VALUES(?,?,?,?,?)',
                    [titulo, calificacion, comentarios, fotoPreview, fechaActual]
                );

                Alert.alert('Exito', 'Sabor Guardado Con Exito')

            }
            navigation.goBack();


        } catch (error) {
            Alert.alert('Error', 'No se pudo guardar')
        }
    }


    return (
        <View style={styles.container}>
            <Text>Describe el sabor</Text>
            <TextInput
                placeholder='Ej: Vainilla'
                value={titulo}
                onChangeText={setTitulo}
            />
            <Text>Porcentaje de calificacion</Text>
            <TextInput
                placeholder='Ej: 10'
                value={calificacion}
                onChangeText={setCalificacion}
            />
            <Text>Comentarios</Text>
            <TextInput
                placeholder='Ej: Me acordé de mi infancia'
                value={comentarios}
                onChangeText={setComentarios}
            />
             <TouchableOpacity onPress={abrirCamara}>
                <MaterialIcons name="add-a-photo" size={24} color="black" />
            </TouchableOpacity>
            {fotoPreview && (
                <Image source={{uri: `data:image/jpeg;base64,${fotoPreview}`}} 
                style={{ width: 160, height: 160, borderRadius: 30, marginRight: 15 }}
                />   
            )}
            <TouchableOpacity onPress={guardarSabor}>
                <Text>Guardar</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {},
});