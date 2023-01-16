import format from 'date-fns/format';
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

    public getFechaMenosMeses(meses:number = 3){
        let date = new Date();
        date.setMonth(date.getMonth() - meses);
        date.setDate(1);
        return date;
    }

    public frmt1(date: string){
        return format(new Date(date), this.format1)
    }

    public dateFrmt1(date: any){
        return format(date, this.format1)
    }

    public frmt2(date: string){
        return format(new Date(date), this.format2)
    }

}
