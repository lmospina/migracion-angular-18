import { Injectable } from '@angular/core';
import ComunicacionesService from './comunicaciones.service';
import ApiRoutes from '../lib/API_routes';

export class BaseApiService {

    protected emp: any = JSON.parse(localStorage.getItem('data') || '{}');
    protected apiRoutes: any;

    constructor(
        protected comunicacionesService: ComunicacionesService,
        private routeKey: keyof typeof ApiRoutes
    ) {
        this.apiRoutes = ApiRoutes[this.routeKey];
    }

    async get(api: string, obj: any) {
        const url = this.apiRoutes[api];
        const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return result;
    }

    async post(api: string, obj: any) {
        const url = this.apiRoutes[api];
        const result = await this.comunicacionesService.postRequest(url, obj, this.emp);
        return result;
    }

    async upload(api: string, obj: any) {
        const url = this.apiRoutes[api];
        const result = await this.comunicacionesService.uploadRequest(url, obj, this.emp);
        return result;
    }

}
