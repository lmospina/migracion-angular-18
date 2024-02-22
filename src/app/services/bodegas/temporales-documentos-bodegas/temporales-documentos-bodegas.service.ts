import { Injectable } from '@angular/core';
import ApiRoutes from 'src/app/lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';
import { global } from '../../../helpers_g/global';
@Injectable({
  providedIn: 'root'
})
export class TemporalesDocumentosBodegasService {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');
  modulo: any = { ...global.modulo };
  constructor(private comunicacionesService: ComunicacionesService) { }

  async listarTiposDocumentosBodegaEmpresa(obj) {

    var url = ApiRoutes.bodegas.listarTiposDocumentosBodegaEmpresa;

    const tiposDocumentosBodegaEmpresa = await this.comunicacionesService.getRequest(url, obj, this.emp);

    try {
      if (!tiposDocumentosBodegaEmpresa.error) {

        return tiposDocumentosBodegaEmpresa;

      } else {
        throw tiposDocumentosBodegaEmpresa;
      }
    } catch (error) {
      return error;
    }
  }
  
  
  async listarDocumetosTemporales(obj) {

    var url = ApiRoutes.bodegas.listarDocumetosTemporales;

    const listaDocumetosTemporales = await this.comunicacionesService.getRequest(url, obj, this.emp);
    console.log("respuesta en listaDocumetosTemporales >>>> ", listaDocumetosTemporales);
    
    try {
      if (!listaDocumetosTemporales.error) {

        return listaDocumetosTemporales.payload;

      } else {
        throw listaDocumetosTemporales;
      }
    } catch (error) {
      return error;
    }
  }
  
  


  async get(api, obj: any) {
    var url = ApiRoutes.bodegas[api];
    const response = await this.comunicacionesService.getRequest(url, obj, this.emp);    
    return response;
  }

  async post(api, obj: any) {    
    var url = ApiRoutes.bodegas[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp);
    return listaProductos;
  }

  async put(api, obj: any, id) {
    var url = ApiRoutes.bodegas[api];
    const listaProductos = await this.comunicacionesService.postRequests(url, obj, this.emp, id);
    return listaProductos;
  
  }
}
