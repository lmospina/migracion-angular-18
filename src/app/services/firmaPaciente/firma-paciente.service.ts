import { Injectable } from '@angular/core';
import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';
import { global } from 'src/app/helpers_g/global';

@Injectable({
  providedIn: 'root'
})
export class FirmaPacienteService {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };

  constructor(public comunicacionesService: ComunicacionesService) { }

  async get(api, obj: any, modulo:any ='firmaPaciente') {
    console.log("obj ger de servicio >>>>>>>>>>>>>>> ", obj);
    
    var url = ApiRoutes[modulo][api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }
 
  async post(api, obj: any, modulo:any ='firmaPaciente') {        
    var url = ApiRoutes[modulo][api];
    const response = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return response;
  }

  async put(api, obj: any, id, modulo:any ='firmaPaciente') {
    var url = ApiRoutes[modulo][api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  }
}
