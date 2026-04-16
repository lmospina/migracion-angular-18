import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';    //Angular 14

@Injectable({
  providedIn: 'root'
})

export class SnackBarService {

    constructor(private _snackBar: MatSnackBar) { }



    /**
        * +Descripcion: Permite mostrar un snackbar
        * @param {string} msg: mensaje a desplegar
        * @param {string} tipo: s = succes , e ? error , w = warning
        * @returns {void}
    */
    open(msg : string, tipo = 's', duration = 8000){
        let panelClass = ["sb_succes"];
        if(tipo == 'e')
            panelClass = ["sb_error"];
        else if(tipo == 'w')
            panelClass = ["sb_warning"];

        this._snackBar.open(msg,"OK",{
                duration,
                horizontalPosition: "center",
                verticalPosition: "top",
                panelClass
            }
        )
    }


    /**
        * +Descripcion: Valida si tiene error
        * @param {string} obj: objeto de error
        * @returns {bool}
    */
    valError(obj : any, duration=7000){
        if(!obj?.error)
            return false;
        else {
            this.open(obj.msg ? obj.msg : 'Se ha presentado un Error, por favor intentelo de nuevo', 'e' , duration);
            return true;
        }
    }


}
