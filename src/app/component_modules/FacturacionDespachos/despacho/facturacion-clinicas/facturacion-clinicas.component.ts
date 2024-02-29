import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import Texto from '../../../../helpers_g/texto';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { StepService } from '../../../../services/step-service.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { DialogExcelUploadComponent } from '../../../../component_utilities/dialog-excel-upload/dialog-excel-upload.component';
import { DialogDatatableComponent } from '../../../../component_utilities/dialog-datatable/dialog-datatable.component';

@Component({
  selector: 'app-facturacion-clinicas',
  templateUrl: './facturacion-clinicas.component.html',
  styleUrls: ['./facturacion-clinicas.component.scss']
})
export class FacturacionClinicasComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    procesos:Array<any> = [];
    filtroBusqueda:string = '';
    loading:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    documento:any = '';
    documentos:Array<any> = [];
    tiposBusqueda:Array<any> = [
        { text: "Id", value: 0, placeholder: "id" },
        { text: "Nombre", value: 1, placeholder: "nombre" }
    ]
    tipoBusqueda:any = this.tiposBusqueda[0];
    estadoBotones: [
        "glyphicon glyphicon-edit",
        "glyphicon glyphicon-ok",
        "fa fa-spinner fa-spin",
        "glyphicon glyphicon-remove"
    ]

    constructor(
        private srvc: FacturacionDespachosService,
        private texto: Texto,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private stepService: StepService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        let documentos = JSON.parse(this.srvc.modulo.variables.find(el => el.nombre == 'Documentos Facturación')?.valor || '{}');
        if(this.srvc.emp.empresa_id && documentos[this.srvc.emp.empresa_id])
            this.documentos = documentos[this.srvc.emp.empresa_id];
        this.listarTemporales();
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'id', prop: 'grupo_id', width: 50},
            {name: 'Factura', width: 100, val: (data) => data.factura_fiscal ? data.prefijo + '-' + data.factura_fiscal : 'Sin factura'},
            {name: 'Nombre Corte', prop: 'nombre_producto_consumo', width: 200},
            {name: 'observaciones', prop: 'observacion', width: 200},
            {name: 'F. Registro', prop: 'fecha_registro', width: 50},
            {name: 'Opc', width: 40},
            {name: 'Estado facturacion', width: 100},
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }


    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorTemporales(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarTemporales();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async listarTemporales() {
        this.loading = true;
        const listado = await this.srvc.get('listarFacturasConsumoBarranquillaTemporales', { terminoBusqueda: this.filtroBusqueda, pagina: this.page.number, tipo: this.tipoBusqueda?.placeholder || ''});
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.procesos = listado.payload;
        await this.inicializarTabla();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async procesar(row) {
        console.log('row :::::::', row);
        if(!this.documento?.documentoId)
            this._snackBar.open('El documento de facturación es necesario.', 'w')
        else {
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: `Generar factura individual`, mensaje: `Confirma que realizara la facturacion , con el prefijo ${this.documento.prefijo}?`}, height: 'auto', width: '40%',});
            dialogRef.afterClosed().subscribe(async result => {
                if(result){
                    this.srvc.csSrvc.showLoader();
                    let response:any = await this.srvc.post('generarFacturaIndividual', {
                        empresa: this.srvc.emp.empresa_id,
                        tipoIdTercero: row.tipo_id_tercero,
                        terceroId: row.tercero_id,
                        tipoPago: "1",
                        pedido: {pedido_cliente_id:this.srvc.emp.empresa_id === 'BQ'? 0 : -1, tipo_id_tercero: row.tipo_id_tercero,  tercero_id: row.tercero_id},
                        documentos: [],
                        facturaEspecial: row.grupo_id,
                        documentoId: this.documento.documentoId,
                        facturacionCosmitet: 0,
                    });
                    this.srvc.csSrvc.hideLoader();
                    if(this._snackBar.valError(response)) return;
                    response = response.payload;
                    this._snackBar.open('Se ha generado correctamente la factura');
                    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                        data: {title: 'Resultado sincronizacion', mensaje: `
                            <h2 style="display: inline; margin: 0">Respuesta WS:</h2> <h3 style="display: inline; margin: 0;"> No sincronizado</h3><br>
                            <h2 style="display: inline; margin: 0">Respuesta BD:</h2> <h3 style="display: inline; margin: 0;"> Log Registrado Correctament</h3><br>
                            <h2 style="display: inline; margin: 0">Cliente:</h2> <h3 style="display: inline; margin: 0;"> ${response.tipoIdTercero}-${response.terceroId} </h3><br>
                            <h2 style="display: inline; margin: 0">Factura:</h2> <h3 style="display: inline; margin: 0;"><b>${response.prefijo}-${response.facturaFiscal}</b></h3>
                        `, esHtml: true, _quitarBotones: true}, height: 'auto', width: '40%',});
                    dialogRef.afterClosed().subscribe(async result => {
                        this.stepService.data = {step: 1, prefijo: response.prefijo,  facturaFiscal: response.facturaFiscal};
                    })
                    await this.listarTemporales();
                }
            })

        }
    }

    async openUploadFile() {
        let columnas = ['codigo', 'cantidad', 'lote', 'fecha_vencimiento', 'valor_unitario', 'iva'];
        const dialogRef = this.dialog.open(DialogExcelUploadComponent, {
            data: {ctrl: this, metodo: this.cargarPlanoProductos, columnas, title: 'Cargar productos a facturar', descripcion: 'Solo se agregaran a la cotización los productos que son 100% validos.', infoAdicional: {
                obtenerFarmacias: this.obtenerFarmacias},
            }, disableClose: true, height: 'auto', width: '40%',
        });
        dialogRef.afterClosed().subscribe(async result => {
            await this.listarTemporales();
        });
        // this.cargarPlanoProductos(null, null);
    }


    async verProductos(row){
        let campos = {grupoId: row.grupo_id, pagina: this.page.number};
        let productos = await this.listarProductosConsumo(campos);
        const dialogRef = this.dialog.open(DialogDatatableComponent, {
            data: {data: productos,cols: [
                {name: 'Codigo', prop: 'codigo_producto', width: 50},
                {name: 'Producto', prop: 'descripcion', width: 160},
                {name: 'Lote', prop: 'lote', width: 20},
                {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 40},
                {name: 'Valor Unitario', prop: 'valor_unitario', width: 50},
                {name: '% IVA', prop: 'iva', width: 20},
                {name: 'Valor Total', width: 50, val: (row) => this.texto.price(row.total)},
            ], title: 'Productos cargados por archivo plano', paginado: true, metodo: this.listarProductosConsumo, ctrl: this, campos},
            disableClose: true, height: 'auto', width: '70%',
        });
        dialogRef.afterClosed().subscribe(async result => {});
        console.log('productos :::::::::::::::::::::::', productos);
    }

    async listarProductosConsumo(data){
        this.srvc.csSrvc.showLoader();
        const listado = await this.srvc.get('listarProductosConsumo', { ...data });
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(listado)) return;
        return listado.payload;
    }

    async cargarPlanoProductos(productos, data){
        if(!data?.farmacia?.tercero_id || this.texto.isEmpty(data.nombreCorte) || this.texto.isEmpty(data.nombreCorte) || !productos.length)
            this._snackBar.open('Todos los campos son requeridos', 'e');
        else{
            this.srvc.csSrvc.showLoader();
            let response = await this.srvc.post('subirArchivo', {productos, nombreCorte: data.nombreCorte, observacion: data.observacion, terceroId: data.farmacia.tercero_id, tipoIdTercero: data.farmacia.tipo_id_tercero});
            this.srvc.csSrvc.hideLoader();
            if(this._snackBar.valError(response)) return [];
            this._snackBar.open('Productos cargados correctamente');
        }
    }


    async obtenerFarmacias(terminoBusqueda){
        console.log('terminoBusqueda ::::::::::::::::::', terminoBusqueda);
        let response = await this.srvc.get('listarClientesGeneral', {terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        this._snackBar.open('Todos los campos son requeridos', 'e');
    }

    async eliminarTemporal(row){
        console.log('terminoBusqueda ::::::::::::::::::', row);
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: `Eliminar Temporal`, mensaje: `Confirma que desea eliminar el temporal?`}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            this.srvc.csSrvc.showLoader();
            let response = await this.srvc.post('eliminarTemporalFacturaConsumoBarranquilla', {grupoId: row.grupo_id});
            this.srvc.csSrvc.hideLoader();
            if(this._snackBar.valError(response)) return [];
            this._snackBar.open('Se ha eliminado correctamente.');
            await this.listarTemporales();
        });
    }

    async imprimirCsv(row){
        this.srvc.csSrvc.showLoader();
        let response = await this.srvc.get('imprimirCsv', {grupoId: row.grupo_id});
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(response)) return [];
        this._snackBar.open('Se ha eliminado correctamente.');
        await this.listarTemporales();
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarTemporales();
    }


    asignar(model: string, event: any) {
        this[model] = event;
    }

}
