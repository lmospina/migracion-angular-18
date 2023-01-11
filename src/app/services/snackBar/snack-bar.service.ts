import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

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
    open(msg : string, tipo = 's'){
        let panelClass = ["sb_succes"];
        if(tipo == 'e')
            panelClass = ["sb_error"];
        else if(tipo == 'w')
            panelClass = ["sb_warning"];

        this._snackBar.open(msg,"OK",{
                duration: 3000,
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
    ValError(obj : any){
        console.log('Estos ValError', obj);
        if(!obj.error)
            return false;
        else {
            this.open(obj.msg ? obj.msg : 'Se ha presentado un Error, por favot intentelo de nuevo', 'e');
            return true;
        }
    }
}
