import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { global } from '../../../helpers_g/global';
import Form from '../../../helpers_g/form';
import Fecha from '../../../helpers_g/fecha';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import { GestionarPedidosFarmaciasService } from '../../../services/pedidos/gestionar-pedidos-farmacias/gestionar-pedidos-farmacias.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';

@Component({
  selector: 'app-gestionar-pedidos-farmacias',
  templateUrl: './gestionar-pedidos-farmacias.component.html',
  styleUrls: ['./gestionar-pedidos-farmacias.component.scss']
})
export class GestionarPedidosFarmaciasComponent implements OnInit {

    empresas:Array<any> = JSON.parse(localStorage.getItem("empresas"));
    centrosUtilidad: any[] = [];
    bodegas: any[] = [];
    tiposUrgencia:Array<any> = [];
    pedido: any = {
        tipo: undefined,
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaActual()),
        empresa: undefined,
        centroUtilidad: undefined,
        bodega: undefined,
        tipoUrgencia:undefined,
        observacion: '',
    }

    constructor(
        public route: ActivatedRoute,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private service: GestionarPedidosFarmaciasService,
        private _snackBar: SnackBarService,
    ) { }

    ngOnInit(): void {
        this.consultarTiposUrgencia();
        this.route.data.subscribe((data) => {
            this.pedido.tipo = data.tipo;
        });
        if(localStorage.getItem("empresas")){
            let idx = null;
            this.empresas.forEach((item, ix) => {
                if(item.razon_social == 'FARMACIAS DUANA')
                    idx = ix;
            });
            if(idx > 0){
                this.pedido.farmacia = this.empresas[idx];
                this.obtenerCentroUtilidad(this.pedido.farmacia.empresa_id)
            }
        }
    }

    async obtenerCentroUtilidad(empresaId){
        this.centrosUtilidad = [];
        this.bodegas = [];
        let response = await this.service.getAth('obtenerCentrosUtilidadEmpresa', {empresa_id: empresaId});
        if(this._snackBar.valError(response)) return [];
        this.centrosUtilidad = response.payload;
        this.pedido.centroUtilidad = undefined;
        this.pedido.bodega = undefined;
    }

    async obtenerBodegas(centroUtilidadId){
        this.bodegas = [];
        let response = await this.service.getAth('obtenerBodegasEmpresaCentroUtilidad', {empresa_id: this.pedido.farmacia.empresa_id,  centro_utilidad_id: centroUtilidadId});
        if(this._snackBar.valError(response)) return [];
        this.bodegas = response.payload;
    }

    async consultarTiposUrgencia(){
        let tiposUrgencia = await this.service.get('consultarTiposUrgencia', {});
        console.log('tiposUrgencia', tiposUrgencia.payload);
        this.tiposUrgencia = tiposUrgencia.payload;
    }

    asignar(campo:string, $event, padre = undefined){
        if(padre){
          this[padre][campo] = $event;
        }else {
          this[campo] = $event;
        }
    }


    // habilitarIncluirProductos(){

    //     if(!$scope.root.pedido.getFarmaciaDestino() || !$scope.root.pedido.getFarmaciaOrigen()){
    //         return false;
    //     }

    //     var centroDestino = $scope.root.pedido.getFarmaciaDestino().getCentroUtilidadSeleccionado();
    //     var centroOrigen  = $scope.root.pedido.getFarmaciaOrigen().getCentroUtilidadSeleccionado();

    //     if((centroDestino && centroDestino.getBodegaSeleccionada()) && (centroOrigen && centroOrigen.getBodegaSeleccionada()) ){
    //         return true;
    //     } else {
    //         return false;
    //     }
    // };

}
