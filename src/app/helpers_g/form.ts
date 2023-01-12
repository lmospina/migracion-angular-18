import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export default class Form {
    public _width = "100%";

     /**
        * +Descripcion: Funcion que veridica si el event.wich es 1=nobutton o 13 enter
        * @param {number} which : recibe en event.which
        * @returns {boolean} en caso de ser los wich validados true de resto false
    */
    public enterOrNoButton(which: number) {
        return which === 13 || which === 1;
    };

    // compareById(f1: Object, f2: Object): boolean {
    //     return f1 && f2 && f1.id === f2.id;
    // }
}

