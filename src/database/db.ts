import * as SQLite from 'expo-sqlite'

export const initDatabase = async () => {
    const db = await SQLite.openDatabaseAsync('MiniBaseDeDatos.db')

    await db.execAsync(
        `PRAGMA journal_mode= WALL;
           CREATE TABLE IF NOT EXISTS registros(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                calificacion INTEGER NOT NULL,
                comentarios TEXT NOT NULL,
                fotoBase64 TEXT NOT NULL,
                fecha TEXT NOT NULL   
            );
        `,

    );
    console.log("Base de datos local creada");
};