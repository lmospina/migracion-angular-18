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
    //IMPORTANTE::::::
    //IMPORTANTE::::::
    // En caso de cambio esta funcion tambien esta declarada en Texto y Tabla
    //IMPORTANTE::::::
    //IMPORTANTE::::::
    public enterOrNoButton(which: number) {
        return which === 13 || which === 1;
    };

    // compareById(f1: Object, f2: Object): boolean {
    //     return f1 && f2 && f1.id === f2.id;
    // }


    public validacionTercerosClientes(clientes){
        let data = [];
        clientes.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '153') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '151') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '973') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);

        });
        return data;
    }


    public abrirEnlace(url){
        let namePdf = `../../assets/documents_generated/generals/${url}`
        window.open(namePdf, '_blank');
    }

    public descargarArchivo(url){
        var link:any = document.createElement("a");
        link.download = url;
        // Construct the uri
        var uri = `../../assets/documents_generated/generals/${url}`;
        link.href = uri;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }



    esObjetoValido = (obj) => {
        return (
            obj !== null &&
            obj !== undefined &&
            typeof obj === 'object' &&
            !Array.isArray(obj) &&
            Object.keys(obj).length > 0
        );
    };



}

