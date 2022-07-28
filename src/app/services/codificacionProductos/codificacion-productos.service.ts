import { Injectable } from '@angular/core';
import { ComunicacionesService } from '../comunicaciones.service';

@Injectable({
  providedIn: 'root'
})
export class CodificacionProductosService {

  constructor() { }

  async listarMoleculas(){
    //let response = await new ComunicacionesService().getRequest(url, {});
    return [];
  }

}