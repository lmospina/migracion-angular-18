import { Injectable } from '@angular/core';
// import ApiRoutes from '../../lib/API_routes';
import ComunicacionesService from '../comunicaciones.service';
import { BaseApiService } from '../base-api.service';

@Injectable({
    providedIn: 'root'
})
export class planillasDespachoService extends BaseApiService {

    constructor(
        public override csSrvc: ComunicacionesService
    ) {
        super(csSrvc, 'planillasDespacho');
    }

}