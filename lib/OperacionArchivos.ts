// fileOperations.ts
import * as fs from 'fs';
import * as path from 'path';

export function copyFileToAnotherLocation(sourceFilePath: string, targetFilePath: string): Promise<boolean> {

    console.log("sourceFilePath ------------------ ", sourceFilePath);
    console.log("targetFilePath ------------------ ", targetFilePath);    

    return new Promise((resolve, reject) => {
        fs.copyFile(sourceFilePath, targetFilePath, (err) => {
            if (err) {
                console.error('Error copying file:', err);
                resolve(false); // Resuelve la promesa con false en caso de error.
                return;
            }
            console.log('File was copied successfully.');
            resolve(true); // Resuelve la promesa con true si la copia fue exitosa.
        });
    });
}
