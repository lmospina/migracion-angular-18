import { Injectable } from '@angular/core';
import { global } from '../../../helpers_g/global';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class I007Service {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };

  constructor(public comunicacionesService: ComunicacionesService) { }

  async get(api, obj: any) {
    var url = ApiRoutes.I007[api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }
 
  async getBodDoc(api, obj: any) {
    var url = ApiRoutes.bodegas[api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }

  async post(api, obj: any) {    
    var url = ApiRoutes.I007[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }
  
  async postBodDoc(api, obj: any) {    
    var url = ApiRoutes.bodegas[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }

  async put(api, obj: any, id) {
    var url = ApiRoutes.I007[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  }
}
