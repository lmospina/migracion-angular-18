import { Injectable } from '@angular/core';
import ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';
import ApiRoutes from '../../../lib/API_routes';


@Injectable({
  providedIn: 'root'
})
export class DispensarFormulangService {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };

  constructor(public comunicacionesService: ComunicacionesService) { }

  async get(api, obj: any, adic = null) {

    var modulo = adic?.modulo ?? 'dispensacionHc';
    
    var url = ApiRoutes[modulo][api];
    if(adic?.loader) this.comunicacionesService.showLoader();
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    if(adic?.loader) this.comunicacionesService.hideLoader();
    return response;
  }
  async getAUTH(api, obj: any) {
    var url = ApiRoutes.authentication[api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }

  async post(api, obj: any) {    
    var url = ApiRoutes.dispensacionHc[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }

  async put(api, obj: any, id) {
    var url = ApiRoutes.dispensacionHc[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  }


}
 