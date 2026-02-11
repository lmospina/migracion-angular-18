import { Injectable, Inject, Optional } from '@angular/core';
import ComunicacionesService from './comunicaciones.service';
import ApiRoutes from '../lib/API_routes';
import { global } from '../helpers_g/global';
import { SnackBarService } from '../services/snackBar/snack-bar.service';

@Injectable({
  providedIn: 'root'
})
export class BaseApiService {

    public emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    public modulo: any = {...global.modulo};
    protected apiRoutes: any;

    constructor(
        protected csSrvc: ComunicacionesService,
        @Optional() @Inject('BASE_ROUTE_KEY') private routeKey: keyof typeof ApiRoutes
    ) {
        this.apiRoutes = ApiRoutes[this.routeKey];
    }

    public setRouteKey(key: keyof typeof ApiRoutes) {
        this.routeKey = key;
        this.apiRoutes = ApiRoutes[key];
        return this;
    }

    async get(api: string, obj: any, adic = null) {
        const url = this.apiRoutes[api];
        if(adic?.loader) this.csSrvc.showLoader();
        const result = await this.csSrvc.getRequest(url, obj, this.emp);
        if(adic?.loader) this.csSrvc.hideLoader();
        return result;
    }

    async post(api: string, obj: any, adic = null) {
        const url = (adic?.route ? ApiRoutes[adic.route] : this.apiRoutes)[api];
        if(adic?.loader) this.csSrvc.showLoader();
        const result = await this.csSrvc.postRequest(url, obj, this.emp);
        if(adic?.loader) this.csSrvc.hideLoader();
        return result;
    }

    // getConLoad(){

    // }

    async upload(api: string, obj: any, adic = null) {
        const url = this.apiRoutes[api];
        if(adic?.loader) this.csSrvc.showLoader();
        const result = await this.csSrvc.uploadRequest(url, obj, this.emp);
        if(adic?.loader) this.csSrvc.hideLoader();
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
