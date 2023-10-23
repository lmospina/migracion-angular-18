import { Injectable } from '@angular/core';
import ApiRoutes from 'src/app/lib/API_routes';
import ComunicacionesService from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class TemporalesDocumentosBodegasService {

  emp: any = JSON.parse(localStorage.getItem('data') || '{}');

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

    try {
      if (!listaDocumetosTemporales.error) {

        return listaDocumetosTemporales;

      } else {
        throw listaDocumetosTemporales;
      }
    } catch (error) {
      return error;
    }
  }
}
