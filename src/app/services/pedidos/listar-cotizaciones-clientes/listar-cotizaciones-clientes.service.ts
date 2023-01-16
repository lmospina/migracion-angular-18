import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import  ComunicacionesService  from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarCotizacionesClientesService {

    constructor(private comunicacionesService: ComunicacionesService) { }


    async obtenerCotizaciones(obj: any){
      var url = ApiRoutes.cotizacionesCliente.listarCotizaciones;
      const listOrdenes = await this.comunicacionesService.getRequest(url, obj);
      return listOrdenes;
      /*
        try{;
          if(!listOrdenes.error){
            return listOrdenes;
          }else{
            throw listOrdenes;
          }
        }catch(error){
          return { error: true, payload: error };
        }
      */
    }
}
