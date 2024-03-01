


import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export default class Texto {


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

    public valNum(e, adicional = true): boolean {
        const charCode = e.which ? e.which : e.keyCode;
        if (charCode > 31 && (charCode < 48 || charCode > 57) && !(charCode == 46 && adicional == true)) {
          return false
        }
        return true
    }

    public onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode)
        const pattern = /^[0-9]*$/
        if (!pattern.test(inputChar)) {
          event.preventDefault()
        }
    }
    /*
    moneyPunto(numberComplete, decimalsNeeded = 2) {
        numberComplete = G.format.decimals(numberComplete, decimalsNeeded);
        valorEntero = numberComplete.split('.')[0];
        valorDecimal = numberComplete.split('.')[1];
        regexp = /(\d+)(\d{3})/;

        while (regexp.test(valorEntero))
            valorEntero = valorEntero.replace(regexp, '$1' + '.' + '$2');

        return valorEntero + '.' + valorDecimal;
    }
    */
}
