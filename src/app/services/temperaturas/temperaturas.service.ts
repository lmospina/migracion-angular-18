import { Injectable } from '@angular/core';
import  ComunicacionesService  from '../comunicaciones.service';
import { BaseApiService } from '../base-api.service';

@Injectable({
  providedIn: 'root'
})
export class TemperaturasService  extends BaseApiService{

    constructor(
        public override csSrvc: ComunicacionesService
    ) {
        super(csSrvc, 'temperaturas');
    }

    /*
    listarNeverasssss() {
        const user = JSON.parse(localStorage.getItem('data') || '{}');

        const params = {
            empresaId: user.empresa_id || user.id_empresa,
            centroUtilidadId: user.centro_utilidad,
            bodegaId: user.bodega_id,
            usuarioId: user.usuario_id,
        };

        console.log('📡 Enviando parámetros a listarNeveras:', params);

        return this.csSrvc.getRequest(
            ApiRoutes.temperaturas.listarNeveras,
            params,
            this.emp
        );
    }

    listarNeverasDashboard(obj: any) {
        let url = ApiRoutes.temperaturas.listarNeverasDashboard;
        return this.comunicacionesService.getRequest(url, obj, this.emp);
    }

    registrarTemperatura(obj: any) {
        let url = ApiRoutes.temperaturas.registrarTemperatura;
        return this.comunicacionesService.postRequests(url, obj, this.emp);
    }

    consultarHistorial(obj: any) {
        let url = ApiRoutes.temperaturas.consultarHistorial;
        return this.comunicacionesService.getRequest(url, obj, this.emp);
    }
    generarPdfTemperaturas(filtros: any) {
        const paramsCorregidos = {
            nombreEmpresa: this.emp.empresa_nombre || 'DUANA & CIA LTDA',
            nombreCentroU: this.emp.centro_utilidad_nombre || 'Centro Utilidad',
            nombreBodega: this.emp.bodega_nombre || 'Bodega Principal',
            fechaInicial: filtros.fechaInicial,
            fechaFinal: filtros.fechaFinal,
            nombreUsuario: this.emp.nombreUsuario,
            empresaId: filtros.empresaId,
            centroUtilidadId: filtros.centroUtilidadId,
            bodegaId: filtros.bodegaId,
            usuarioId: filtros.usuarioId,
        };

        console.log('✅ PARÁMETROS CORREGIDOS:', paramsCorregidos);

        return this.comunicacionesService.getRequest(
            ApiRoutes.temperaturas.generarPdfTemperaturas,
            paramsCorregidos,
            this.emp
        );
    }
    */
}
