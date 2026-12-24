import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList, Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useState, useEffect } from 'react';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

type Registros = {
    id: number,
    titulo: string,
    calificacion: string,
    comentarios: string,
    fotoBase64: string,
    fecha: string
}

export default function ListaScreen({ navigation }: any) {

    const db = useSQLiteContext();

    const [sabores, setSabores] = useState<Registros[]>([]);

    const cargarSabores = async () => {
        const resultado = await db.getAllAsync<Registros>(
            "SELECT * FROM registros ORDER BY id DESC"
        );
        setSabores(resultado);
    };

    useEffect(() => {
        const unsuscribe = navigation.addListener('focus', () => {
            cargarSabores();
        });

        return unsuscribe;
    }, [navigation]);

    const borrarSabor = async (id: number) => {
        await db.runAsync('DELETE FROM registros WHERE id = ?', [id]);
        cargarSabores();
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>

                <View style={styles.header}>
                    <Text style={styles.headerSubtitle}>MI COLECCIÓN PERSONAL</Text>
                    <View style={styles.headerRow}>
                        <Text style={styles.headerTitle}>Mis Sabores</Text>

                        <View style={styles.iceCreamIcon}>
                            <Ionicons
                                name="ice-cream"
                                size={30}
                                color="#F5D79E"
                            />
                        </View>
                    </View>
                    <Text style={styles.headerDescription}>
                        Guarda los sabores que hacen especiales tus recuerdos.
                    </Text>
                </View>

                <FlatList
                    data={sabores}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}

                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <MaterialCommunityIcons
                                name="ice-cream"
                                size={65}
                                color="#C89B77"
                            />
                            <Text style={styles.emptyTitle}>
                                Aún no tienes sabores
                            </Text>
                            <Text style={styles.emptyText}>
                                Registra tu primer sabor y comienza tu colección.
                            </Text>
                        </View>
                    }

                    renderItem={({ item }) => (
                        <View style={styles.card}>

                            <Image
                                source={{
                                    uri: `data:image/jpeg;base64,${item.fotoBase64}`
                                }}
                                style={styles.cardImage}
                            />

                            <View style={styles.cardContent}>

                                <Text style={styles.cardTitle}>
                                    {item.titulo}
                                </Text>

                                <View style={styles.ratingContainer}>
                                    <AntDesign
                                        name="star"
                                        size={17}
                                        color="#E8A23A"
                                    />
                                    <Text style={styles.ratingText}>
                                        {item.calificacion}/10
                                    </Text>
                                </View>

                                <Text style={styles.commentLabel}>
                                    Mi experiencia
                                </Text>

                                <Text style={styles.cardComment}>
                                    {item.comentarios || 'Sin comentarios'}
                                </Text>

                                <View style={styles.dateContainer}>
                                    <AntDesign
                                        name="calendar"
                                        size={14}
                                        color="#9B8A7D"
                                    />
                                    <Text style={styles.dateText}>
                                        {item.fecha}
                                    </Text>
                                </View>

                                <View style={styles.actionsContainer}>

                                    <TouchableOpacity
                                        style={styles.editButton}
                                        onPress={() =>
                                            navigation.navigate('NuevoSabor', {
                                                id: item.id,
                                                tituloActual: item.titulo,
                                                calificacionActual: item.calificacion,
                                                comentariosActuales: item.comentarios,
                                                fotoActual: item.fotoBase64
                                            })
                                        }
                                    >
                                        <FontAwesome5
                                            name="edit"
                                            size={16}
                                            color="#FFFFFF"
                                        />
                                        <Text style={styles.buttonText}>
                                            Editar
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.deleteButton}
                                        onPress={() =>
                                            Alert.alert(
                                                'Eliminar sabor',
                                                '¿Seguro que deseas eliminar este sabor?',
                                                [
                                                    {
                                                        text: 'Cancelar',
                                                        style: 'cancel'
                                                    },
                                                    {
                                                        text: 'Eliminar',
                                                        style: 'destructive',
                                                        onPress: () => borrarSabor(item.id)
                                                    }
                                                ]
                                            )
                                        }
                                    >
                                        <MaterialCommunityIcons
                                            name="delete-outline"
                                            size={20}
                                            color="#B84A42"
                                        />
                                    </TouchableOpacity>

                                </View>

                            </View>
                        </View>
                    )}
                />

                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => navigation.navigate('NuevoSabor', {
                        id: undefined,
                        tituloActual: '',
                        calificacionActual: '',
                        comentariosActuales: '',
                        fotoActual: ''
                    })}
                >
                    <AntDesign
                        name="plus"
                        size={25}
                        color="#FFFFFF"
                    />
                </TouchableOpacity>

            </View>
        </SafeAreaView>

    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#5B3928',
    },

    container: {
        flex: 1,
        backgroundColor: '#FFF9F3',
    },

    header: {
        backgroundColor: '#5B3928',
        paddingHorizontal: 24,
        paddingTop: 35,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },

    headerSubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#EBC6A5',
        letterSpacing: 2,
        marginBottom: 8,
    },

    headerTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: 8,
    },

    headerDescription: {
        fontSize: 14,
        color: '#F0DDD0',
        lineHeight: 21,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    iceCreamIcon: {
        backgroundColor: '#8D5A3C',
        width: 48,
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#D8B99D',
    },

    listContent: {
        padding: 20,
        paddingBottom: 110,
        flexGrow: 1,
    },

    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        marginBottom: 22,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#5B3928',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.10,
        shadowRadius: 8,
    },

    cardImage: {
        width: '100%',
        height: 220,
        resizeMode: 'cover',
    },

    cardContent: {
        padding: 20,
    },

    cardTitle: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#4A3024',
        marginBottom: 10,
    },

    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF3DF',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 12,
        marginBottom: 18,
    },

    ratingText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#A96A24',
        marginLeft: 7,
    },

    commentLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#A68A78',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 6,
    },

    cardComment: {
        fontSize: 15,
        color: '#68564B',
        lineHeight: 23,
        marginBottom: 18,
    },

    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },

    dateText: {
        fontSize: 13,
        color: '#9B8A7D',
        marginLeft: 7,
    },

    actionsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },

    editButton: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#B7794D',
        paddingVertical: 13,
        borderRadius: 14,
        gap: 9,
    },

    buttonText: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },

    deleteButton: {
        width: 48,
        height: 46,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FCEAE7',
        borderRadius: 14,
    },

    addButton: {
        position: 'absolute',
        bottom: 25,
        right: 25,
        width: 65,
        height: 65,
        borderRadius: 33,
        backgroundColor: '#B7794D',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 7,
        shadowColor: '#5B3928',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.25,
        shadowRadius: 6,
    },

    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 25,
        paddingBottom: 60,
    },

    emptyTitle: {
        fontSize: 21,
        fontWeight: 'bold',
        color: '#5B3928',
        marginTop: 15,
        marginBottom: 8,
    },

    emptyText: {
        fontSize: 14,
        color: '#9B8A7D',
        textAlign: 'center',
        lineHeight: 22,
    },

});