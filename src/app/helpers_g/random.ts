import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export default class Random {


   /**
        * Descripcion: Se encarga de registrar el log en el archivo
        * @param {any} length : el objeto numerico que dice la cantidad de
        * @returns {String} result :  objeto con string generado de forma aleatoria
    */

    public string(length: any) {
        let result           = '';
        let characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let charactersLength = characters.length;
        for ( var i = 0; i < length; i++ ) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }

}
