import { Injectable } from '@angular/core';
import { global } from '../../../helpers_g/global';
import ApiRoutes from '../../../lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class E009Service {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };

  constructor(public comunicacionesService: ComunicacionesService) { }

  async get(api, obj: any, modulo:any ='E009') {
    var url = ApiRoutes[modulo][api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }
 
  async post(api, obj: any, modulo:any ='E009') {    
    console.log("estamos aqui!!!!");
    
    var url = ApiRoutes[modulo][api];
    const response = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return response;
  }

  async put(api, obj: any, id) {
    var url = ApiRoutes.I007[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  }
}
