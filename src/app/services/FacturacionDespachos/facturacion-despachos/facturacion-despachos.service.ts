import { Injectable } from '@angular/core';
import  ComunicacionesService  from '../../comunicaciones.service';
import { BaseApiService } from '../../base-api.service';

@Injectable({
  providedIn: 'root'
})
export class FacturacionDespachosService  extends BaseApiService{

    constructor(
        public override csSrvc: ComunicacionesService
    ) {
        super(csSrvc, 'facturacionDespachos');
    }


    
}
