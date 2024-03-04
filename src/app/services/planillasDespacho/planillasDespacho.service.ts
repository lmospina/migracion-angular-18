import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';

@Injectable({
    providedIn: 'root'
})
export class planillasDespachoService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(private comunicacionesService: ComunicacionesService) { }

    async get(api, obj: any){
        var url = ApiRoutes.planillasDespacho[api];
        const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return result;
    }

    async post(api, obj: any){
        var url = ApiRoutes.planillasDespacho[api];
        const result = await this.comunicacionesService.postRequests(url, obj, this.emp);
        return result;
    }

    async upload(api, obj: any){
        var url = ApiRoutes.planillasDespacho[api];
        const result = await this.comunicacionesService.uploadRequest(url, obj, this.emp);
        return result;
    }

}