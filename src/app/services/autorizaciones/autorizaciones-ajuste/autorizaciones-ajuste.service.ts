import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';

@Injectable({
    providedIn: 'root'
})
export class AutorizacionesAjusteService {


    emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    modulo: any = { ...global.modulo };

    constructor(private comunicacionesService: ComunicacionesService) { }

    async getBodDoc(api, obj: any) {
        var url = ApiRoutes.bodegas[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async get(api, obj: any) {
        var url = ApiRoutes.autorizacionesAjustes[api];
        const response = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return response;
    }

    async post(api, obj: any) {
        var url = ApiRoutes.autorizacionesAjustes[api];
        const response = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return response;
    }
}
