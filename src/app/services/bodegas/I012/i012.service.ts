import { Injectable } from '@angular/core';
import ComunicacionesService from '../../comunicaciones.service';
import ApiRoutes from '../../../lib/API_routes';
import { global } from '../../../helpers_g/global';
import { BaseApiService } from '../../base-api.service';

@Injectable({
  providedIn: 'root'
})
export class I012Service  extends BaseApiService{

    constructor(
        public override csSrvc: ComunicacionesService
    ) {
        super(csSrvc, 'I012');
    }

}
