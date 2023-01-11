import { Injectable } from '@angular/core';
import ApiRoutes from '../../../lib/API_routes';
import { ComunicacionesService } from '../../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class ListarPedidosClientesService {

  constructor() { }


  async obtenerCotizaciones(obj: any){
    var url = ApiRoutes.pedidosCliente.listarCotizaciones;
    const listOrdenes = await new ComunicacionesService().getRequest(url, obj);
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
