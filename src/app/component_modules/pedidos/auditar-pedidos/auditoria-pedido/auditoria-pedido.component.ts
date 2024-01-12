import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { Location } from '@angular/common';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { AuditarPedidosService } from '../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { SeleccionLotesComponent } from './seleccion-lotes/seleccion-lotes.component';

@Component({
  selector: 'app-auditoria-pedido',
  templateUrl: './auditoria-pedido.component.html',
  styleUrls: ['./auditoria-pedido.component.scss']
})
export class AuditoriaPedidoComponent implements OnInit {
    readonly CLE = 1;
    readonly FSA = 2;
    documentos:Array<any> = [];
    justificaciones:Array<any> = [];
    documento:any = null;
    pedido:any = null;
    temporal:any;
    codigoBarras:boolean = false;
    pedidos:Array<any> = [];
    auditatos:Array<any> = [];
    colSeparados:any = {...this.tabla.columnas};
    colAuditados:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';

    constructor(
        private srvc: AuditarPedidosService,
        public dialog: NgDialogAnimationService,
        private location: Location,
        private router: Router,
        public form: Form,
        private route: ActivatedRoute,
        private _snackBar: SnackBarService,
        public tabla: Tabla
    ) { }

    ngOnInit(): void {

        // const state:any = this.location.getState();
        this.pedido = {
            "documento_temporal_id": 134474,
            "usuario_id": 1350,
            "bodegas_doc_id": 2318,
            "numero_pedido": 273663,
            "tipo_id_cliente": "NIT",
            "identificacion_cliente": "805027743",
            "nombre_cliente": "DUMIAN MEDICAL S.A.S",
            "direccion_cliente": "CR 36 A 6 42 TEMPLETE",
            "telefono_cliente": "5141810",
            "tipo_id_vendedor": "CC ",
            "idetificacion_vendedor": "67039648",
            "nombre_vendedor": "TATIANA C",
            "estado": "1",
            "observacion": "Cotizacion Dusoft nuevo :)",
            "descripcion_estado": "Activo",
            "estado_actual_pedido": "7",
            "descripcion_estado_actual_pedido": "En Auditoria",
            "estado_separacion": "2",
            "descripcion_estado_separacion": "En Auditoria",
            "fecha_registro": "02-01-2024",
            "fecha_separacion_pedido": "02-01-2024",
            "empresa_id": "EC",
            "es_pedido_origen": null,
            "es_pedido_destino": null,
            "es_pedido_final": null,
            "responsables": [
                {
                    "numero_pedido": 273663,
                    "estado": "7",
                    "descripcion_estado": "En Auditoria",
                    "operario_id": 24,
                    "nombre_responsable": "Mauricio Barrios",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2024-01-02T15:36:36.029Z",
                    "fecha_registro": "2024-01-02T15:36:36.029Z",
                    "sw_terminado": "0"
                },
                {
                    "numero_pedido": 273663,
                    "estado": "6",
                    "descripcion_estado": "Separacion Finalizada",
                    "operario_id": 24,
                    "nombre_responsable": "Mauricio Barrios",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2024-01-02T15:33:03.471Z",
                    "fecha_registro": "2024-01-02T15:33:03.471Z",
                    "sw_terminado": "1"
                },
                {
                    "numero_pedido": 273663,
                    "estado": "1",
                    "descripcion_estado": "Asignado",
                    "operario_id": 206,
                    "nombre_responsable": "MAURICIO BARRIOS",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2024-01-02T13:26:39.036Z",
                    "fecha_registro": "2024-01-02T13:26:39.036Z",
                    "sw_terminado": "1"
                },
                {
                    "numero_pedido": 273663,
                    "estado": "0",
                    "descripcion_estado": "No Asignado",
                    "operario_id": null,
                    "nombre_responsable": null,
                    "usuario_id_responsable": null,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2024-01-02T13:22:59.615Z",
                    "fecha_registro": "2024-01-02T13:22:59.615Z",
                    "sw_terminado": "1"
                }
            ],
            "auditor_responsable": "Mauricio Barrios",
            "auditor_operario_id": 24,
            "auditor_usuario_id": 1350,
            "separador_responsable": "MAURICIO BARRIOS",
            "separador_operario_id": 206,
            "separador_usuario_id": 1350
        }
        this.pedido = {
            "documento_temporal_id": 134457,
            "usuario_id": 1350,
            "bodegas_doc_id": 2318,
            "numero_pedido": 273653,
            "tipo_id_cliente": "NIT",
            "identificacion_cliente": "805027743",
            "nombre_cliente": "DUMIAN MEDICAL S.A.S",
            "direccion_cliente": "CR 36 A 6 42 TEMPLETE",
            "telefono_cliente": "5141810",
            "tipo_id_vendedor": "CC ",
            "idetificacion_vendedor": "67039648",
            "nombre_vendedor": "TATIANA C",
            "estado": "1",
            "observacion": "Cotizacion Dusoft nuevo :)",
            "descripcion_estado": "Activo",
            "estado_actual_pedido": "7",
            "descripcion_estado_actual_pedido": "En Auditoria",
            "estado_separacion": "2",
            "descripcion_estado_separacion": "En Auditoria",
            "fecha_registro": "11-12-2023",
            "fecha_separacion_pedido": "13-12-2023",
            "empresa_id": "EC",
            "es_pedido_origen": "273653 - 273652 - PP - DUMIAN MEDICAL S.A.S",
            "es_pedido_destino": null,
            "es_pedido_final": null,
            "responsables": [
                {
                    "numero_pedido": 273653,
                    "estado": "7",
                    "descripcion_estado": "En Auditoria",
                    "operario_id": 24,
                    "nombre_responsable": "Mauricio Barrios",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2023-12-18T18:23:59.299Z",
                    "fecha_registro": "2023-12-18T18:23:59.299Z",
                    "sw_terminado": "0"
                },
                {
                    "numero_pedido": 273653,
                    "estado": "6",
                    "descripcion_estado": "Separacion Finalizada",
                    "operario_id": 24,
                    "nombre_responsable": "Mauricio Barrios",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2023-12-18T18:22:22.082Z",
                    "fecha_registro": "2023-12-18T18:22:22.082Z",
                    "sw_terminado": "1"
                },
                {
                    "numero_pedido": 273653,
                    "estado": "1",
                    "descripcion_estado": "Asignado",
                    "operario_id": 206,
                    "nombre_responsable": "MAURICIO BARRIOS",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2023-12-11T14:20:06.336Z",
                    "fecha_registro": "2023-12-11T14:20:06.336Z",
                    "sw_terminado": "1"
                }
            ],
            "auditor_responsable": "Mauricio Barrios",
            "auditor_operario_id": 24,
            "auditor_usuario_id": 1350,
            "separador_responsable": "MAURICIO BARRIOS",
            "separador_operario_id": 206,
            "separador_usuario_id": 1350
        }
        this.pedido = {
            "documento_temporal_id": 134481,
            "usuario_id": 1350,
            "bodegas_doc_id": 0,
            "numero_pedido": 273652,
            "tipo_id_cliente": "NIT",
            "identificacion_cliente": "830023202",
            "nombre_cliente": "COSMITET LTDA CORPORACION DE SERVICIOS MEDICOS INTERNACIONALES THEM Y COMPAÑIA LTDA",
            "direccion_cliente": "CL 64 G 88 A 88",
            "telefono_cliente": "7422299",
            "tipo_id_vendedor": "CC ",
            "idetificacion_vendedor": "67039648",
            "nombre_vendedor": "TATIANA C",
            "estado": "1",
            "observacion": "Cotizacion Dusoft nuevo :)",
            "descripcion_estado": "Activo",
            "estado_actual_pedido": "6",
            "descripcion_estado_actual_pedido": "Separacion Finalizada",
            "estado_separacion": "1",
            "descripcion_estado_separacion": "Separacion Finalizada",
            "fecha_registro": "11-12-2023",
            "fecha_separacion_pedido": "11-01-2024",
            "empresa_id": "03",
            "es_pedido_origen": null,
            "es_pedido_destino": "273653 - 273652 - PP - DUMIAN MEDICAL S.A.S",
            "es_pedido_final": null,
            "responsables": [
                {
                    "numero_pedido": 273652,
                    "estado": "6",
                    "descripcion_estado": "Separacion Finalizada",
                    "operario_id": 24,
                    "nombre_responsable": "Mauricio Barrios",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2024-01-11T22:25:56.999Z",
                    "fecha_registro": "2024-01-11T22:25:56.999Z",
                    "sw_terminado": "1"
                },
                {
                    "numero_pedido": 273652,
                    "estado": "1",
                    "descripcion_estado": "Asignado",
                    "operario_id": 206,
                    "nombre_responsable": "MAURICIO BARRIOS",
                    "usuario_id_responsable": 1350,
                    "usuario_id": 1350,
                    "nombre_usuario": "MAURICIO BARRIOS",
                    "fecha_asignacion": "2024-01-11T22:25:09.523Z",
                    "fecha_registro": "2024-01-11T22:25:09.523Z",
                    "sw_terminado": "1"
                }
            ],
            "separador_responsable": "MAURICIO BARRIOS",
            "separador_operario_id": 206,
            "separador_usuario_id": 1350
        };

        if(true){
        // if(state?.pedido){
        //     this.pedido = state.pedido;
            this.route.data.subscribe((data) => {
                console.log('data *******************', data)
                this.pedido.tipo = data.tipo;
            });
            this.traerDocumentoTemporal();
            this.obtenerJustificaciones();
            this.consultarProductosAuditados();
            this.inicializarTablaAuditados();
            this.inicializarTablaSeparados();
        }



    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTablaSeparados() {
        // let width = 150;
        let columns:any = [
            {name: 'Código', prop: 'codigo_producto', width: 100},
            {name: 'Nombre Producto', prop: 'descripcion_producto', width: 500},
            {name: 'Fecha V', prop: 'fecha_vencimiento', width: 100},
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'Pendiente T.', prop: 'cantidad_pendiente', width: 100},
            {name: 'Ingresado', prop: 'cantidad_separada', width: 100},
            {name: 'Solicitado', prop: 'cantidad_solicitada', width: 100},
            {name: 'Opciones', width: 100},
        ];
        this.colSeparados.cols = columns;
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
    inicializarTablaAuditados() {
        // let width = 150;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto' , width: 100},
            {name: 'Nombre Producto', prop: 'descripcion_producto', width: 500},
            {name: 'Cantidad Separada', prop: 'cantidad_ingresada', width: 100},
            {name: 'Existencia Producto', prop: 'existencia_actual', width: 100},
            {name: 'Existencia Lote', prop: 'existencia_bodega', width: 100},
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Opciones', width: 100},
        ];
        this.colAuditados.cols = columns;
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscadorProductos(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarProductos();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarProductos() {
        const listado = await this.srvc.post('auditoriaProductosClientes', { numeroPedido: this.pedido.numero_pedido, terminoBusqueda: this.filtroBusqueda, filtro: {codigoBarras: this.codigoBarras, descripcionProducto: !this.codigoBarras}});
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        this.inicializarTablaSeparados();
    }

    /**
      * +Descripcion: obtiene el listado de productos audtitados
      * @returns {void}
    */
     async consultarProductosAuditados() {
        const listado = await this.srvc.get('consultarProductosAuditados', { documentoTemporalId: this.pedido.documento_temporal_id});
        if(this._snackBar.valError(listado)) return;
        this.auditatos = listado.payload;
    }

    async obtenerDocumentosDespacho(){
        let response = await this.srvc.get('consultarDocumentosUsuario',{tipoDocumento: 'E008'});
        if(this._snackBar.valError(response)) return [];
        console.log('this.srvc.emp.empresa_id', this.srvc.emp.empresa_id);
        console.log('documento ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::', this.srvc.emp);
        if(this.srvc.emp.empresa_id){
            let medipol = ['901236226'];
            let documento:any;
            if(this.srvc.emp.empresa_id == 'BQ')
                documento = 'EFB';
            else if(medipol.includes(this.pedido.identificacion_cliente))
                documento = 'EFM';
            else if(this.srvc.emp.empresa_id == '03')
                documento = 'RBD';
            else if(this.pedido.tipo == 2)
                documento = 'EFC';
            else
                documento = 'DCC';
            documento = response.payload.find((el) => el.prefijo == documento);
            if(documento){
                this.documentos = [{text: 'Selelcione un Documento'}, documento];
                if(this.temporal.bodegas_doc_id){
                    let doc = this.documentos.find(el => this.temporal.bodegas_doc_id == el.bodegas_doc_id)
                    if(doc) this.documento = doc;
                } else{
                    this.documento = this.documentos[0];
                }
            }
        } //actualizarTipoDocumentoTemporalFarmacias
    }

    async traerDocumentoTemporal(){
        let response:any = await this.srvc.get(this.pedido.tipo == 1 ? 'consultarDocumentoTemporalClientes' : 'consultarDocumentoTemporalFarmacias' , {numeroPedido: this.pedido.numero_pedido});
        if(this._snackBar.valError(response)) return;
        this.temporal = null;
        if(response.payload){
            this.temporal = response.payload;
            await this.obtenerDocumentosDespacho();
        }
    }

    async actualizarTipoDocumentoTemporal(documento){
        if(documento.prefijo){
            this.documento = documento;
            const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Verificar el prefijo del documento', mensaje: 'Esta seguro que desea asignar este prefijo al documento?'} });
            dialogRef.afterClosed().subscribe(async result => {
                if(result === true){
                    console.log('this.this.temporal ::::::::::::::::::::::::::::::::::::', this.temporal);
                    let response = await this.srvc.post(this.pedido.tipo == 1 ? 'actualizarTipoDocumentoTemporalClientes' : 'actualizarTipoDocumentoTemporalFarmacias', {
                        bodegasDocId: documento.bodegas_doc_id,
                        numeroPedido: this.pedido.numero_pedido,
                        documentoTemporalId: this.temporal.documento_temporal_id
                    })
                    if(this._snackBar.valError(response)) return;
                    this.temporal.bodegas_doc_id = documento.bodegas_doc_id;
                    this._snackBar.open('Documento Temporal Actualizado Correctamete')
                }
            })

        }
    }


    async seleccionLotes(producto){
        let dialogRef =  this.dialog.open(SeleccionLotesComponent, {
            data: {
                ...this.pedido,
                producto,
                temporal: this.temporal,
                esCliente: this.CLE == this.pedido.tipo,
                justificaciones: this.justificaciones
            },
            height: 'auto',
            width: '60%',
            panelClass:'icon-outside',
            animation: { to: 'bottom' },
            disableClose: true
        });
        dialogRef.afterClosed().subscribe(async result => {
            await this.refrescar();
        })
    }

    async obtenerJustificaciones(){
        let justificaciones = await this.srvc.get('obtenerJustificaciones', {})
        if(this._snackBar.valError(justificaciones)) return {};
        this.justificaciones = justificaciones.payload;
    }

    async auditarPedido(producto, auditado){
        let auditoria = await this.srvc.post('auditarProductoDocumentoTemporal', {
            docTmpId: this.temporal.documento_temporal_id,
            numeroPedido: this.pedido.numero_pedido,
            justificacion: {},
            codigoProducto: producto.codigo_producto,
            itemId: producto.item_id,
            auditado: auditado
        })
        if(this._snackBar.valError(auditoria)) return {};
        this._snackBar.open(auditado ? 'Se ha auditado el producto' : 'El producto ya no se encuentra auditado');
        await this.refrescar();
    }

    async generarDocumentoDespachoClientes(){
        let generarDocumento = await this.srvc.post('generarDocumentoDespachoClientes', {
            docTmpId: this.temporal.documento_temporal_id,
            numeroPedido: this.pedido.numero_pedido,
        });
        if(this._snackBar.valError(generarDocumento)) return {};
        this._snackBar.open('Se ha generado el producto');
    }

    volver(){
        this.router.navigate(['/pedidos/#/AuditarPedidos']);
    }

    async refrescar(){
        await this.consultarProductosAuditados();
        await this.listarProductos();
    }

}
