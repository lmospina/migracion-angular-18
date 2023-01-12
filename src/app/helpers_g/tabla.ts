// import { ColumnMode } from '../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';


// let estados_cotizaciones: string[] =  [
//     "buttonEstdos button_danger",
//     "buttonEstdos button_success",
//     "tibuttonEstdos button_danger",
//     "buttonEstdos button_info",
//     "buttonEstdos button_warning",
//     "btn btn-success btn-xs",
//     "buttonEstdos button_warning"
// ];

// let estados_pedidos: string[] =  [
//     "tibuttonEstdos button_danger",
//     "buttonEstdos button_warning",
//     "buttonEstdos button_success",
//     "buttonEstdos button_info",
//     "btn btn-success btn-xs",
//     "tibuttonEstdos button_danger",
//     "buttonEstdos button_warning",
//     "buttonEstdos button_success",
//     "buttonEstdos button_success",
//     "buttonEstdos button_info",
//     "buttonEstdos button_warning",
//     "buttonEstdos button_warning"
// ];


// export const Tabla = {
//     //Objeto predeterminado
//     ColumnMode: ColumnMode,
//     //Valor predetermibado
//     scrollH: false,
//     //Limite de la tabla
//     limit: 25,
//     //Valores por defecto de la tabla
//     administrarColumnas: { width_tabla : "100%", display_menu : "none" },
//     //Objeto incial para tabla
//     columnas: { cols: [], allColumns: [] },
//     //contiene  la lista de las clases de los estados de los cotizaciones, cada clase esta en la posición segun el "id" estado
//     estados_cotizaciones: estados_cotizaciones,
//     //contiene  la lista de las clases de los estados de los pedidos, cada clase esta en la posición segun el "id" estado
//     estados_pedidos: estados_pedidos,
//     // Por documentar
//     resizeTable(time: number) {
//         setTimeout(() => window.dispatchEvent(new Event('resize')), time);
//     },
//     /**
//         * +Descripcion: Devuelve la clase segun en indice que recibe
//         * @param {number} idx : indice del array
//         * @returns {string} la clase segun el indive
//     */
//     getDescripcionEstadoCotizacion(idx: number) {
//         return estados_cotizaciones[0];
//     },
// } as const;




import { ColumnMode } from '../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export default class AppHelper {
    //contiene  la lista de las clases de los estados de los cotizaciones, cada clase esta en la posición segun el "id" estado
    public estados_cotizaciones: string[] =  [
        "buttonEstdos button_danger",
        "buttonEstdos button_success",
        "tibuttonEstdos button_danger",
        "buttonEstdos button_info",
        "buttonEstdos button_warning",
        "btn btn-success btn-xs",
        "buttonEstdos button_warning"
    ];
    //contiene  la lista de las clases de los estados de los pedidos, cada clase esta en la posición segun el "id" estado
    public estados_pedidos: string[] =  [
        "tibuttonEstdos button_danger",
        "buttonEstdos button_warning",
        "buttonEstdos button_success",
        "buttonEstdos button_info",
        "btn btn-success btn-xs",
        "tibuttonEstdos button_danger",
        "buttonEstdos button_warning",
        "buttonEstdos button_success",
        "buttonEstdos button_success",
        "buttonEstdos button_info",
        "buttonEstdos button_warning",
        "buttonEstdos button_warning"
    ];

     //Objeto predeterminado
     public ColumnMode =  ColumnMode;
     //Valor predetermibado
     public scrollH = false;
     //Limite de la tabla
     public limit = 25;
     //Valores por defecto de la tabla
     public administrarColumnas = { width_tabla : "100%", display_menu : "none" };
     //Objeto incial para tabla
     public columnas:any = { cols: [], allColumns: [] };

     // Por documentar
     public resizeTable(time: number) {
         setTimeout(() => window.dispatchEvent(new Event('resize')), time);
     }
     /**
         * +Descripcion: Devuelve la clase segun en indice que recibe
         * @param {number} idx : indice del array
         * @returns {string} la clase segun el indive
     */
     public getDescripcionEstadoCotizacion(idx: number) {
         return this.estados_cotizaciones[0];
     };
}
