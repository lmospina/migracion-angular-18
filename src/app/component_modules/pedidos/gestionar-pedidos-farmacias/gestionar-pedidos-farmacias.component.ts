import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { global } from '../../../helpers_g/global';
import Form from '../../../helpers_g/form';
import Fecha from '../../../helpers_g/fecha';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import { GestionarPedidosFarmaciasService } from '../../../services/pedidos/gestionar-pedidos-farmacias/gestionar-pedidos-farmacias.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { ListarProductosFarmaciaComponent } from './listar-productos-farmacia/listar-productos-farmacia.component'
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-gestionar-pedidos-farmacias',
  templateUrl: './gestionar-pedidos-farmacias.component.html',
  styleUrls: ['./gestionar-pedidos-farmacias.component.scss']
})
export class GestionarPedidosFarmaciasComponent implements OnInit {

    empresas:Array<any> = JSON.parse(localStorage.getItem("farmacias"));
    centrosUtilidad: any[] = [];
    bodegas: any[] = [];
    tiposUrgencia:Array<any> = [];
    laboratorios:Array<any> = [];
    pedido: any = {
        tipo: undefined,
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaActual()),
        tipoProductoId: '',
        farmacia: undefined,
        esTemporal: false,
        centroUtilidad: undefined,
        bodega: undefined,
        tipoUrgencia:undefined,
        observacion: 'Dusoft nuevo pedido farmacia',
        productos: []
    }

    permisos:any = {
        modificarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_pedido'),
        modificacionEspecial: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificacion_especial_pedidos'),
        crearPedidos: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_pedido'),
    };

    constructor(
        public route: ActivatedRoute,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public dialog: MatDialog,
        public texto: Texto,
        private service: GestionarPedidosFarmaciasService,
        private _snackBar: SnackBarService,
    ) { }

    ngOnInit(): void {
        this.consultarTiposUrgencia();
        this.listarLaboratorios();
        this.route.data.subscribe((data) => {
            this.pedido.tipo = data.tipo;
        });
        if(localStorage.getItem("farmacias")){
            let idx = null;
            this.empresas.forEach((item, ix) => {
                if(item.descripcion == 'FARMACIAS DUANA')
                    idx = ix;
            });
            if(idx > 0){
                this.pedido.farmacia = this.empresas[idx];
                this.obtenerCentroUtilidad(this.pedido.farmacia)
            }
        }
    }

    // async obtenerCentroUtilidad(empresaId){
    //     this.centrosUtilidad = [];
    //     this.bodegas = [];
    //     let response = await this.service.getAth('obtenerCentrosUtilidadEmpresa', {empresa_id: empresaId});
    //     if(this._snackBar.valError(response)) return [];
    //     this.centrosUtilidad = response.payload;
    //     this.pedido.centroUtilidad = undefined;
    //     this.pedido.bodega = undefined;
    // }


    async obtenerCentroUtilidad(empresa){
        console.log('empresa**************', empresa);
        this.centrosUtilidad = [];
        this.bodegas = [];
        this.centrosUtilidad = empresa.centros;
        this.pedido.centroUtilidad = undefined;
        this.pedido.bodega = undefined;
    }

    // async obtenerBodegas(centroUtilidadId){
    //     this.bodegas = [];
    //     let response = await this.service.getAth('obtenerBodegasEmpresaCentroUtilidad', {empresa_id: this.pedido.farmacia.empresa_id,  centro_utilidad_id: centroUtilidadId});
    //     if(this._snackBar.valError(response)) return [];
    //     this.bodegas = response.payload;
    // }

    async obtenerBodegas(centroUtilidad){
        this.bodegas = [];
        this.bodegas = centroUtilidad.bodegas;
    }

    async consultarTiposUrgencia(){
        let tiposUrgencia = await this.service.get('consultarTiposUrgencia', {});
        console.log('tiposUrgencia', tiposUrgencia.payload);
        this.tiposUrgencia = tiposUrgencia.payload;
    }

    async listarLaboratorios(){
        let laboratorios = await this.service.get('listarLaboratorios', {});
        this.laboratorios = laboratorios.payload;
    }


    buscarProductos(): void {
        const dialogRef = this.dialog.open(ListarProductosFarmaciaComponent, {
            data: {...this.pedido, laboratorios: this.laboratorios}, width: '100%', maxWidth: '95vw', maxHeight: '90vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log('result ******-------------------', result);
            if(typeof result === "object"){
                if(!this.pedido.esTemporal)
                    this.pedido.esTemporal = result.esTemporal;
                if(this.texto.isEmpty(this.pedido.tipoProductoId, true))
                    this.pedido.tipoProductoId = result.tipoProductoId

            }
            console.log('this.pedido.esTemporal', this.pedido.esTemporal);
            console.log('this.pedido.tipoProductoId', this.pedido.tipoProductoId);

            //se agrega ya que por alguna razon sobreecribe la tabla por lo cual se inicializa de nuevo
            // this.inicializarTabla();
            // console.log('result ***********************************************', result);
            // if(result.numeroCotizacion && !this.pedido.numeroCotizacion){
            //     this.pedido.numeroCotizacion = result.numeroCotizacion;
            //     this.pedido.tipoProductoId = result.tipoProductoId;
            // }
            // if(result.change){
            //     console.log('result *************************++', this.misColumnas);
            //     await this.consultarDetalleCotizacion();
            // }


        });
    }

    asignar(campo:string, $event, padre = undefined){
        if(padre){
          this[padre][campo] = $event;
        }else {
          this[campo] = $event;
        }
    }

    validarCampos(){
        let ped = this.pedido;
        console.log('ped.tipo >= 0' , ped.tipo >= 0)
        console.log('ped.tipoUrgencia' , ped.tipoUrgencia ? true : false)
        console.log('ped.empresa' , ped.empresa ? true : false)
        console.log('ped.centroUtilidad' , ped.centroUtilidad ? true : false)
        console.log('ped.bodega' , ped.bodega ? true : false)
        console.log('ped.observacion.length > 5' , ped.observacion.length > 5)
        return ped.tipo >= 0 && ped.tipoUrgencia && ped.farmacia && ped.centroUtilidad && ped.bodega && ped.observacion.length > 5;
    };


    async consultarEncabezadoTemporal(bodega){
        let encabezados = await this.consultarEncabezadoPedidoTemporal(bodega);
        if(encabezados.length > 0){
            let urgencia = this.tiposUrgencia.find(item => item.urgencia_id == encabezados[0].urgencia_id);
            this.pedido.tipoUrgencia = urgencia;
            this.pedido.observacion = encabezados[0].observacion;
            this.pedido.esTemporal = true;
        }
    }

    async consultarDetallePedidoTemporal(){
        let detalle = await this.service.get('', {

        })
    }


    async consultarEncabezadoPedidoTemporal(bodega = null){
        let bod = bodega || this.pedido.bodega;
        let encabeado  = await this.service.get('consultarPedidoFarmaciaTemporal', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: bodega.bodega_id
        });
        if(this._snackBar.valError(encabeado)) return [];
        return encabeado.payload;
    }

    habilitarIncluirProductos(){
        if(this.pedido.numeroPedido)
            return (this.permisos.modificacionEspecial);
        else
            return (this.permisos.crearPedidos && !this.pedido.temporalId) || (this.pedido.temporalId && (this.permisos.modificarPedido || this.pedido.creado));
    };

}
