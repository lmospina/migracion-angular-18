import { Injectable } from '@angular/core';
import ComunicacionesService from '../comunicaciones.service';
import ApiRoutes from '../../lib/API_routes';

@Injectable({
  providedIn: 'root'
})
export class CodificacionProductosService {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');

  constructor(private comunicacionesService: ComunicacionesService) { }

  async listarMoleculas(){
    //let response = await new ComunicacionesService().getRequest(url, {});
    return [];
  }

  async get(api, obj: any){
    var url = ApiRoutes.kardex[api];
    const listaProductos = await this.comunicacionesService.getRequest(url, obj, this.emp);
    return listaProductos;
  }

  async post(api, obj: any){
    var url = ApiRoutes.kardex[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }

}
