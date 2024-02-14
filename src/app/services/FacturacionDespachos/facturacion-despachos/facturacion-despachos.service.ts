import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class FacturacionDespachosService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = {...global.modulo};
    routes:any = ApiRoutes.facturacionDespachos;

    constructor(public csSrvc: ComunicacionesService) { }

    async get(api, obj: any){
        const response = await this.csSrvc.getRequest(this.routes[api], obj, this.emp);
        return response;
    }

    async getNew(api, obj: any){
        const response = await this.csSrvc.getRequest(this.routes[api], obj, this.emp);
        return response;
    }

    async post(api, obj: any){
        const response = await this.csSrvc.postRequests(this.routes[api], obj, this.emp);
        return response;
    }
}
