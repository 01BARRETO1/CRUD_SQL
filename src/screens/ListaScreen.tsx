import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useState, useEffect } from 'react';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';

type Registros = {
    id: number,
    titulo: string,
    calificacion: string,
    comentarios: number,
    fotoBase64: string,
    fecha: string
}

export default function ListaScreen({ navigation }: any) {

    const db = useSQLiteContext();

    const [sabores, setSabores] = useState<Registros[]>([]);

    const cargarSabores = async () => {
        const resultado = await db.getAllAsync<Registros>(
            "SELECT * FROM registros ORDER by id DESC",
        );
        setSabores(resultado);
    };

    useEffect(() => {
        const unsuscribe = navigation.addListener('focus', () => {
            cargarSabores();
        })
        return unsuscribe
    }, [navigation])

    const borrarSabor = async (id: number) => {
        await db.runAsync('DELETE FROM registros WHERE id = ? ', [id])
        cargarSabores();
    }



    return (
        <View style={styles.container}>
            <FlatList
                data={sabores}
                keyExtractor={(item) => item.id.toString()}
                ListEmptyComponent={
                    <Text>Registra un nuevo sabor</Text>
                }
                renderItem={({ item }) => (
                    <View>
                        <Image
                            source={{ uri: `data:image/jpeg;base64,${item.fotoBase64}` }}
                            style={{ width: 260, height: 260, borderRadius: 30, marginRight: 15 }}
                        />
                        <View>
                            <Text>{item.titulo}</Text>
                            <Text>{item.calificacion}/10</Text>
                            <Text>{item.comentarios}</Text>
                            <Text>{item.fecha}</Text>
                        </View>
                        <TouchableOpacity onPress={() => borrarSabor(item.id)}>
                            <MaterialCommunityIcons name="delete" size={24} color="black" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() =>
                                navigation.navigate('NuevoSabor', { id: item.id })
                            }>
                            <FontAwesome5 name="edit" size={24} color="black" />
                        </TouchableOpacity>
                    </View>

                )}

            />
            <TouchableOpacity onPress={() => navigation.navigate('NuevoSabor')}>
                <AntDesign name="file-add" size={24} color="black" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {},
});