import { Injectable } from '@angular/core';
import ComunicacionesService from './comunicaciones.service';
import ApiRoutes from '../lib/API_routes';
import { global } from '../helpers_g/global';

export class BaseApiService {

    public emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    public modulo: any = {...global.modulo};
    protected apiRoutes: any;

    constructor(
        protected csSrvc: ComunicacionesService,
        private routeKey: keyof typeof ApiRoutes
    ) {
        this.apiRoutes = ApiRoutes[this.routeKey];
    }

    async get(api: string, obj: any) {
        const url = this.apiRoutes[api];
        const result = await this.csSrvc.getRequest(url, obj, this.emp);
        return result;
    }

    async post(api: string, obj: any) {
        const url = this.apiRoutes[api];
        const result = await this.csSrvc.postRequest(url, obj, this.emp);
        return result;
    }

    async upload(api: string, obj: any) {
        const url = this.apiRoutes[api];
        const result = await this.csSrvc.uploadRequest(url, obj, this.emp);
        return result;
    }

    async getTiposIdTerceros(){
        if(localStorage.getItem('tiposIdTerceros')){
            let tiposIdTerceros = JSON.parse(localStorage.getItem('tiposIdTerceros'));
            return tiposIdTerceros;
        } else {
            const result = await this.csSrvc.getRequest(ApiRoutes.facturacionDespachos.listarTiposTerceros, {}, this.emp);
            if(result.error == false){
                localStorage.setItem('tiposIdTerceros', JSON.stringify(result.payload));
                return result.payload;
            }
        }
        
        
    }

}
