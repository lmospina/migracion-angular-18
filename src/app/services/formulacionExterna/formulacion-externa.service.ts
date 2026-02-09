import { Injectable } from '@angular/core';
import { global } from 'src/app/helpers_g/global';
import ComunicacionesService from '../comunicaciones.service';
import ApiRoutes from 'src/app/lib/API_routes';


@Injectable({
    providedIn: 'root'
})
export class FormulacionExternaService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = { ...global.modulo };

    constructor(public comunicacionesService: ComunicacionesService) { }

    async getHC(api, obj: any) {
        var url = ApiRoutes.dispensacionHc[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async get(api, obj: any) {

        var url = ApiRoutes.formulacionExterna[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async post(api, obj: any) {
        var url = ApiRoutes.formulacionExterna[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return listaProductos;
    }

    async put(api, obj: any, id) {
        var url = ApiRoutes.formulacionExterna[api];
        const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
        return listaProductos;
    }

    async upload(api, obj: any) {
        var url = ApiRoutes.formulacionExterna[api];
        const result = await this.comunicacionesService.uploadRequest(url, obj, this.emp);
        return result;
    }

    async getTiposDocumentos(){
        if(localStorage.getItem('tiposIdTerceros')){
            let tiposDocumentos = JSON.parse(localStorage.getItem('tiposIdTerceros'));
            return tiposDocumentos;
        } else {
            const result = await this.comunicacionesService.getRequest(ApiRoutes.dispensacionHc.listarTipoDocumento, {}, this.emp);
            if(result.error == false){
                localStorage.setItem('tiposIdTerceros', JSON.stringify(result.payload));
                return result.payload;
            }
        }
    }

}
