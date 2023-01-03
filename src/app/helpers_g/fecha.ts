import format from 'date-fns/format';

const format1:string = 'MM/dd/yyyy'
const format2:string = 'MM/dd/yyyy HH:mm:ss'

export const Fecha = {
    getFechaIncial(){
        return new Date(new Date().getFullYear(), 0);
    },
    getFechaMenosMeses(meses:number = 3){
        let date = new Date();
        date.setMonth(date.getMonth() - meses);
        date.setDate(1);
        return date;
    },
    frmt1(date: string){
        return format(new Date(date), format1)
    },
    frmt2(date: string){
        return format(new Date(date), format2)
    },
} as const;
