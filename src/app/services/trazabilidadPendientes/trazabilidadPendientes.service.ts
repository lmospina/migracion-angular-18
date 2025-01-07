import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';
import Ramdom from '../../helpers_g/random';

@Injectable({
    providedIn: 'root'
})
export class TrazabilidadPendientesService {

    emp: any = JSON.parse(localStorage.getItem('data') || '{}');

    constructor(public comunicacionesService: ComunicacionesService, private ramdom: Ramdom) { }

    async get(api, obj: any) {
        var url = ApiRoutes.trazabilidadPendientes[api];
        const result = await this.comunicacionesService.getRequest(url, obj, this.emp);
        return result;
    }

    async post(api, obj: any) {
        var url = ApiRoutes.trazabilidadPendientes[api];
        console.log("OBJ DEL POST", obj)
        const result = await this.comunicacionesService.postRequest(url, obj, this.emp);
        return result;
    }

    async upload(api, obj: any) {
        var url = ApiRoutes.trazabilidadPendientes[api];
        const result = await this.comunicacionesService.uploadRequest(url, obj, this.emp);
        return result;
    }

    async put(api, obj: any, id, module = null) {
        let url = ApiRoutes.trazabilidadPendientes[api];
        const response = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
        return response;
    }


    async listarPendientes(obj: any) {
        var url = ApiRoutes.trazabilidadPendientes.listarPendientes;
        const listPendientes = await this.comunicacionesService.getRequest(url, obj, this.emp);
        try {
            if (!listPendientes.error) {
                return listPendientes.payload;
            } else {
                throw listPendientes.payload;
            }
        } catch (error) {
            return { error: true, payload: error };
        }
    }

    async generarPDfUltimaEntrega(obj) {
        console.log("obj en generarPDfDocumentoBodega >>>> ", obj);
        var url = ApiRoutes.trazabilidadPendientes.generarPDfUltimaEntrega;

        const doc = await this.comunicacionesService.postRequests(url, obj, this.emp);
        console.log("consulta en generarPDfDocumentoBodega XDXDXD>> ", doc);

        try {
            if (!doc.error) {

                return doc;

            } else {
                throw doc;
            }
        } catch (error) {
            return error;
        }

    }


}
