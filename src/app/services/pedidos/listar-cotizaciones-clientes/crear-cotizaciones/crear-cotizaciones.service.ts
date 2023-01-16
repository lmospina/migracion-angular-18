import { Injectable } from '@angular/core';
import ApiRoutes from '../../../../lib/API_routes';
import  ComunicacionesService  from '../../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class CrearCotizacionesService {

  constructor(private comunicacionesService: ComunicacionesService) { }

  async obtenerClientes(obj: {}){
    var url = ApiRoutes.cotizacionesCliente.listarClientes;
    const listClientes = await this.comunicacionesService.getRequest(url, obj);
    return listClientes;

  }
}
