


import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export default class Texto {


    public capitalize (text) {
        return text.replace(/(^|\s)([a-z])/g, function (m, p1, p2) { return p1 + p2.toUpperCase(); });
    }

    public obtenerUrlParametros (urlString, parametros) {
        var url = new URL(urlString);
        url.search = new URLSearchParams(parametros).toString();
        //console.log(url.href);
        return url.href;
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
     isEmpty(param:any, strict:boolean = false) {
        if(typeof param == 'string')
            param = param.trim();
         return param || ((param === 0 || param === false || param === '0') && !strict) ? false : true
    }
}
