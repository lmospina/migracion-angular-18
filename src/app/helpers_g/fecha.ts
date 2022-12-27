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
} as const;
