import { format, parseISO  } from 'date-fns'
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export default class Fecha {

    public format1:string = 'MM/dd/yyyy';
    public format2:string = 'MM/dd/yyyy HH:mm:ss';


    public getFechaIncial(){
        return new Date(new Date().getFullYear(), 0);
    }

    public getFechaActual(){
        return new Date();
    }

    public getFechaMenosMeses(meses:number = 3){
        let date = new Date();
        date.setMonth(date.getMonth() - meses);
        date.setDate(1);
        return date;
    }

    public getFechaMenos3Meses(meses:number = 3){
        let date = new Date();
        date.setMonth(date.getMonth() - meses);
        return date;
    }

    public frmt1(date: string){
        return format(new Date(date), this.format1)
    }

    public dateFrmt1(date: any){
        return format(date, this.format1)
    }

    public frmt2(date: string){
        return format(parseISO(date), this.format2)
    }

    public getPrimerDiaPrimerMes() {
        return new Date(new Date().getFullYear(), 0, 1);
    }

}
