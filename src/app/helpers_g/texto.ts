


import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export default class Texto {


    estadosPedidoGeneral:Array<any> = [
        {value: 0, estado:"no_asignados", descripcion:"No Asignado", class: ' _bg_danger'},
        {value: 1, estado:"asignados", descripcion:"Asignado", class: ' _bg_warning'},
        {value: 2, estado:"auditados", descripcion:"Auditado", class: ' _bg_primary'},
        {value: 3, estado:"en_zona_despacho", descripcion:"Zona Despacho", class: ' _bg_info'},
        {value: 4, estado:"despachado", descripcion:"Despachado", class: ' _bg_success btn-xs '},
        {value: 5, estado:"despachado_pendientes", descripcion:"Despachado con Pdtes", class: ' _bg_danger'},
        {value: 6, estado:"separacion_finalizada", descripcion:"Separacion Finalizada", class: ' _bg_warning'},
        {value: 7, estado:"en_auditoria", descripcion:"En Auditoría", class: ' _bg_primary'},
        {value: 8, estado:"auditados_pdtes", descripcion:"Auditado con Pdtes", class: ' _bg_primary'},
        {value: 9, estado:"en_zona_despacho_pdtes", descripcion:"Zona con Pdtes", class: ' _bg_info'},
        {value: 10, estado:"por_autorizar", descripcion:"Por Autorizar", class: ' _bg_warning'},
        {value: 11, estado:"anulado", descripcion:"Anulado", class: ' _bg_warning'},
        {value: 12, estado:"en_transito", descripcion:"En Transito", class: ' _bg_danger'},
    ];

    estadosPedido:Array<any> = [
        {value: '', estado:"", descripcion:"Todos"},
        ...this.estadosPedidoGeneral
    ];


    estadosPedidoCliente:Array<any> = [
        {value: '', estado:"", descripcion:"Todos"},
        {value: 0, estado:"inactivo", descripcion:"Inactivo", esEstado: true},
        {value: 1, estado:"activo", descripcion:"Activo", esEstado: true},
        {value: 2, estado:"anulado", descripcion:"Anulado", esEstado: true},
        {value: 3, estado:"entregado", descripcion:"Entregado", esEstado: true},
        {value: 4, estado:"autorizar_cartera", descripcion:"Autorizar cartera", esEstado: true},
        {value: 5, estado:"denegado_cartera", descripcion:"Denegado cartera", esEstado: true, divide: true},
        ...this.estadosPedidoGeneral
    ];
    

    prefijosFat:any = {
        '03': [
            // {id: 624, descripcion:"FCD", class: 'success'},
            {id: 792, descripcion:"FED", class: 'primary'},
        ],
        'BQ' : []
    }


    prefijosFaturacion = Object.values(this.prefijosFat)
    .flatMap(arr => 
        (arr as any).map(item => item.descripcion)
    );


    tiposPago:Array<any> = [
        {id: 1, descripcion:"Efectivo", class: 'success'},
        {id: 2, descripcion:"Cheque", class: 'warning'},
        {id: 3, descripcion:"Credito", class: 'danger'},
    ];


    /**
        * +Descripcion: Funcion que veridica si el event.wich es 1=nobutton o 13 enter
        * @param {number} which : recibe en event.which
        * @returns {boolean} en caso de ser los wich validados true de resto false
    */
    //IMPORTANTE::::::
    //IMPORTANTE::::::
    // En caso de cambio esta funcion tambien esta declarada en Texto y Form
    //IMPORTANTE::::::
    //IMPORTANTE::::::
    public enterOrNoButton(which: number) {
        return which === 13 || which === 1;
    };


    public capitalize (text) {
        return text.replace(/(^|\s)([a-z])/g, function (m, p1, p2) { return p1 + p2.toUpperCase(); });
    }

    public obtenerUrlParametros (urlString, parametros) {
        console.log('parametros ======>', urlString, parametros);
        var url = new URL(urlString);
        Object.keys(parametros).forEach(item => { parametros[item] = parametros[item] === undefined ? '' : parametros[item] })
        url.search = new URLSearchParams(parametros).toString();
        //console.log(url.href);
        return url.href;
    }

    public getParametros(parametros) {
        console.log('parametros ======>', parametros);
        const params = new HttpParams();
        Object.keys(parametros).forEach(item => {
            params.set(item, parametros[item]);
        });
        return params;
    }

    public recortarTexto (texto) {
        console.log(texto.length)
        return (texto.length > 13 && texto.length < 16)?texto:((texto.length > 13)?`${texto.substr(0,13)}...`:texto);
    }


    /**
        * +Descripcion: verifica en el valor que llega como parametro se este vacio
        * @param {any} param : el valor a verificar
        * @param {boolean} strict : verifica si es es estricto con los casos de 0 y false;
        * @returns {boolean} dependiendo de las validaciones
    */
     public isEmpty(param:any, strict:boolean = true) {
        if(typeof param == 'string')
            param = param.trim();
         return param || ((param === 0 || param === false || param === '0') && !strict) ? false : true
    }


    public decimals(number, decimalsNeeded = 2) {
        if (!number || !number.toString()) number = 0;

        number = number.toString();
        if (number.lastIndexOf('.') === -1) { number += '.'; }

        for (let i = 0; i < decimalsNeeded; i++) { number += '0'; }

        return number.substring(0, (number.lastIndexOf('.') + (decimalsNeeded + 1)));
    }


    public price(numberComplete) {
        // const formatterPeso = new Intl.NumberFormat('es-CO', {
        //     style: 'currency',
        //     currency: 'COP',
        //     minimumFractionDigits: 0
        //   })
        const numberFormat = new Intl.NumberFormat("en-US");
        return (numberComplete ? `$ ${numberFormat.format(numberComplete)}` : '$ 0.00');
    }

    public valNum(e: any, permitirDecimales: boolean = true): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        
        // Obtenemos el valor actual que hay en el input
        const valorActual = e.target.value; 

        // CASO 1: Es un Numero (0-9) -> Permitir
        if (charCode >= 48 && charCode <= 57) {
            return true;
        }

        // CASO 2: Es un Punto (.)
        if (charCode === 46) {
            // Si el parámetro dice que NO queremos decimales -> Bloquear
            if (!permitirDecimales) return false;

            // Si ya existe un punto en el texto actual -> Bloquear (para evitar 1.2.3)
            if (valorActual.includes('.')) return false;

            // Si no hay punto y están permitidos -> Permitir
            return true;
        }

        // CASO 3: Teclas de control (Backspace, Tab, Enter, Flechas) -> Permitir
        // Usualmente códigos menores a 32
        if (charCode < 32) {
            return true;
        }

        // Cualquier otra cosa (letras, símbolos) -> Bloquear
        return false;
    }

    public onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode)
        const pattern = /^[0-9]*$/
        if (!pattern.test(inputChar)) {
          event.preventDefault()
        }
    }



    convetirDataDialog(response:any) {
        let responseData = response;
        responseData.validos = responseData.validos ?? {};
        const validosKeys = Object.keys(responseData.validos);
        const totalValidos = validosKeys.length;
        const totalInvalidos = Object.keys(responseData.invalidos).length;

        let dataParaDialogo: any = {
            ...responseData,
            validosKeys,
            totalValidos: totalValidos,
            totalInvalidos: totalInvalidos,
        };
        return dataParaDialogo;
    }


    /*
    moneyPunto(numberComplete, decimalsNeeded = 2) {
        numberComplete = G..decimals(numberComplete, decimalsNeeded);
        valorEntero = numberComplete.split('.')[0];
        valorDecimal = numberComplete.split('.')[1];
        regexp = /(\d+)(\d{3})/;

        while (regexp.test(valorEntero))
            valorEntero = valorEntero.replace(regexp, '$1' + '.' + '$2');

        return valorEntero + '.' + valorDecimal;
    }
    */
}
