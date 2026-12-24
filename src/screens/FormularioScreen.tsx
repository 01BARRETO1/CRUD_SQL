import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { useSQLiteContext } from 'expo-sqlite';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function FormularioScreen({ navigation, route }: any) {

    // Recibimos los parámetros de navegación
    const idEdicion = route.params?.id;
    const tituloEdicion = route.params?.tituloActual || '';
    const califEdicion = route.params?.calificacionActual?.toString() || '';
    const comenEdicion = route.params?.comentariosActuales || '';
    const fotoEdicion = route.params?.fotoActual || '';

    // Estados del formulario
    const [titulo, setTitulo] = useState(tituloEdicion);
    const [calificacion, setCalificacion] = useState(califEdicion);
    const [comentarios, setComentarios] = useState(comenEdicion);
    const [fotoPreview, setFotoPreview] = useState(fotoEdicion);

    const db = useSQLiteContext();

    // Actualizamos los campos cuando cambian los parámetros
    useEffect(() => {
        setTitulo(tituloEdicion);
        setCalificacion(califEdicion);
        setComentarios(comenEdicion);
        setFotoPreview(fotoEdicion);
    }, [
        idEdicion,
        tituloEdicion,
        califEdicion,
        comenEdicion,
        fotoEdicion
    ]);

    // Abrimos la cámara
    const abrirCamara = async () => {

        const { status } = await ImagePicker.requestCameraPermissionsAsync();

        if (status !== 'granted') {
            return Alert.alert('Error', 'Permiso denegado');
        }

        const result = await ImagePicker.launchCameraAsync({
            base64: true,
            quality: 0.3
        });

        if (!result.canceled && result.assets[0].base64) {
            setFotoPreview(result.assets[0].base64);
        }
    };

    // Guardamos o actualizamos el sabor
    const guardarSabor = async () => {

        if (!titulo.trim() || !fotoPreview || !calificacion.trim()) {
            return Alert.alert('Error', 'Completa los campos requeridos');
        }

        const fechaActual = new Date().toLocaleDateString();

        try {

            if (idEdicion != null) {

                await db.runAsync(
                    `UPDATE registros
                     SET titulo = ?,
                         calificacion = ?,
                         comentarios = ?,
                         fotoBase64 = ?
                     WHERE id = ?`,
                    [titulo, calificacion, comentarios, fotoPreview, idEdicion]
                );

                Alert.alert('Éxito', 'Sabor actualizado correctamente');

            } else {

                await db.runAsync(
                    `INSERT INTO registros
                    (titulo, calificacion, comentarios, fotoBase64, fecha)
                    VALUES (?, ?, ?, ?, ?)`,
                    [titulo, calificacion, comentarios, fotoPreview, fechaActual]
                );

                Alert.alert('Éxito', 'Sabor guardado correctamente');
            }

            navigation.goBack();

        } catch (error) {
            console.log(error);
            Alert.alert('Error', 'No se pudo guardar');
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.keyboardContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >

            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                <View style={styles.header}>

                    <View style={styles.headerIcon}>
                        <MaterialCommunityIcons
                            name="ice-cream"
                            size={35}
                            color="#B7794D"
                        />
                    </View>

                    <Text style={styles.headerTitle}>
                        {idEdicion != null
                            ? 'Editar sabor'
                            : 'Nuevo sabor'}
                    </Text>

                    <Text style={styles.headerSubtitle}>
                        {idEdicion != null
                            ? 'Actualiza los detalles de tu experiencia.'
                            : 'Guarda un nuevo recuerdo lleno de sabor.'}
                    </Text>

                </View>

                <View style={styles.formCard}>

                    {/* TÍTULO */}

                    <Text style={styles.label}>
                        Nombre del sabor
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Ej: Vainilla"
                        placeholderTextColor="#B5A69B"
                        value={titulo}
                        onChangeText={setTitulo}
                    />

                    {/* CALIFICACIÓN */}

                    <Text style={styles.label}>
                        Calificación
                    </Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Ej: 10"
                        placeholderTextColor="#B5A69B"
                        value={calificacion}
                        onChangeText={setCalificacion}
                        keyboardType="numeric"
                    />

                    <Text style={styles.helperText}>
                        Califica tu experiencia del 1 al 10.
                    </Text>

                    {/* COMENTARIOS */}

                    <Text style={styles.label}>
                        Comentarios
                    </Text>

                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Ej: Me acordé de mi infancia..."
                        placeholderTextColor="#B5A69B"
                        value={comentarios}
                        onChangeText={setComentarios}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                    />

                    {/* FOTOGRAFÍA */}

                    <Text style={styles.label}>
                        Fotografía del sabor
                    </Text>

                    <TouchableOpacity
                        style={styles.cameraButton}
                        onPress={abrirCamara}
                    >
                        <MaterialIcons
                            name="add-a-photo"
                            size={28}
                            color="#B7794D"
                        />

                        <Text style={styles.cameraText}>
                            {fotoPreview
                                ? 'Cambiar fotografía'
                                : 'Tomar fotografía'}
                        </Text>

                        <Text style={styles.cameraSubtitle}>
                            Captura tu momento especial
                        </Text>
                    </TouchableOpacity>

                    {/* VISTA PREVIA */}

                    {fotoPreview ? (
                        <View style={styles.imageContainer}>

                            <Image
                                source={{
                                    uri: `data:image/jpeg;base64,${fotoPreview}`
                                }}
                                style={styles.imagePreview}
                            />

                            <View style={styles.imageBadge}>
                                <MaterialIcons
                                    name="check-circle"
                                    size={16}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.imageBadgeText}>
                                    Foto seleccionada
                                </Text>
                            </View>

                        </View>
                    ) : null}

                    {/* BOTÓN GUARDAR */}

                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={guardarSabor}
                    >
                        <MaterialIcons
                            name="save"
                            size={22}
                            color="#FFFFFF"
                        />

                        <Text style={styles.saveButtonText}>
                            {idEdicion != null
                                ? 'Actualizar sabor'
                                : 'Guardar sabor'}
                        </Text>
                    </TouchableOpacity>

                </View>

            </ScrollView>

        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({

    keyboardContainer: {
        flex: 1,
        backgroundColor: '#FFF9F3',
    },

    container: {
        flex: 1,
        backgroundColor: '#FFF9F3',
    },

    scrollContent: {
        padding: 20,
        paddingBottom: 45,
    },

    header: {
        alignItems: 'center',
        marginTop: 15,
        marginBottom: 25,
    },

    headerIcon: {
        width: 75,
        height: 75,
        borderRadius: 38,
        backgroundColor: '#F8E9DB',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },

    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#4A3024',
        marginBottom: 8,
    },

    headerSubtitle: {
        fontSize: 14,
        color: '#9B8A7D',
        textAlign: 'center',
        lineHeight: 21,
    },

    formCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 25,
        padding: 22,
        elevation: 3,
        shadowColor: '#5B3928',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.08,
        shadowRadius: 8,
    },

    label: {
        fontSize: 15,
        fontWeight: '700',
        color: '#5B3928',
        marginBottom: 9,
        marginTop: 15,
    },

    input: {
        backgroundColor: '#FFF9F3',
        borderWidth: 1,
        borderColor: '#EBDDD1',
        borderRadius: 13,
        paddingHorizontal: 15,
        paddingVertical: 14,
        fontSize: 15,
        color: '#4A3024',
    },

    helperText: {
        fontSize: 12,
        color: '#A68A78',
        marginTop: 7,
    },

    textArea: {
        height: 115,
        paddingTop: 14,
    },

    cameraButton: {
        borderWidth: 1.5,
        borderColor: '#D8B99D',
        borderStyle: 'dashed',
        backgroundColor: '#FFF9F3',
        borderRadius: 16,
        paddingVertical: 25,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 5,
    },

    cameraText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#8D5A3C',
        marginTop: 10,
    },

    cameraSubtitle: {
        fontSize: 12,
        color: '#A68A78',
        marginTop: 5,
    },

    imageContainer: {
        marginTop: 20,
        borderRadius: 18,
        overflow: 'hidden',
        backgroundColor: '#F5EAE0',
        position: 'relative',
    },

    imagePreview: {
        width: '100%',
        height: 230,
        resizeMode: 'contain',
    },

    imageBadge: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        backgroundColor: '#5B3928',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 7,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },

    imageBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#FFFFFF',
    },

    saveButton: {
        backgroundColor: '#B7794D',
        borderRadius: 15,
        paddingVertical: 17,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginTop: 30,
        elevation: 3,
    },

    saveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },

});