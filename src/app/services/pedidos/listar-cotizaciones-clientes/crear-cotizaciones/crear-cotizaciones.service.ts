import { Injectable } from '@angular/core';
import ApiRoutes from '../../../../lib/API_routes';
import  ComunicacionesService  from '../../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class CrearCotizacionesService {

  constructor(private comunicacionesService: ComunicacionesService) { }

  async obtenerProveedores(obj: {}){
    var url = ApiRoutes.ordenesCompra.listarProveedores;
    const listProveedores = await this.comunicacionesService.getRequest(url, obj);

  }
}
