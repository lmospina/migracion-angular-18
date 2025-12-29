import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import Texto from '../../../../helpers_g/texto';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { StepService } from '../../../../services/step-service.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { DialogExcelUploadNewComponent } from '../../../../component_utilities/dialog-excel-upload-new/dialog-excel-upload-new.component';
import { DialogDatatableComponent } from '../../../../component_utilities/dialog-datatable/dialog-datatable.component';
import { DialogFacturaComponent } from '../dialog-factura/dialog-factura.component';
import { DialogFacturacionGrupalComponent } from '../dialog-facturacion-grupal/dialog-facturacion-grupal.component';

import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-facturacion-clinicas',
  templateUrl: './facturacion-clinicas.component.html',
  styleUrls: ['./facturacion-clinicas.component.scss']
})
export class FacturacionClinicasComponent implements OnInit {


    prefijoFacturacion:any;
    prefijosFat:Array<any> = this.texto.prefijosFat[this.srvc.emp.empresa_id];
    // facturacionIndcividual = true;

    columnas:any = {...this.tabla.columnas};
    procesos:Array<any> = [];
    filtroBusqueda:string = '';
    loading:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    // documento:any = '';
    // documentos:Array<any> = [];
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
        public texto: Texto,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        private stepService: StepService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        // let documentos = JSON.parse(this.srvc.modulo.variables.find(el => el.nombre == 'Documentos Facturación')?.valor || '{}');
        // if(this.srvc.emp.empresa_id && documentos[this.srvc.emp.empresa_id])
        //     this.documentos = documentos[this.srvc.emp.empresa_id];
        this.listarTemporales();
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'id', prop: 'grupo_id', width: 10},
            {name: 'Factura', width: 30, val: (data) => data.factura_fiscal ? data.prefijo + '-' + data.factura_fiscal : 'Sin factura'},
            {name: 'Nombre Corte', prop: 'nombre_producto_consumo', width: 400},
            {name: 'observaciones', prop: 'observacion', width: 400},
            {name: 'F. Registro', prop: 'fecha_registro', width: 30},
            {name: 'Opc', width: 5},
            {name: 'Estado facturacion', width: 80},
            {name: 'Dian', width: 5},
            {name: 'FI', width: 5},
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
     async valifacionesFacturacion() {
        console.log('this.prefijoFacturacion :::::::', this.prefijoFacturacion);
        if(!this.prefijoFacturacion?.id){
            this._snackBar.open('El documento de facturación es necesario.', 'w');
            return false;
        } else {
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: `Generar factura individual`, mensaje: `Confirma que realizara la facturacion , con el prefijo ${this.prefijoFacturacion.descripcion}?`}, height: 'auto', width: '40%',});
            const result = await firstValueFrom(dialogRef.afterClosed());
            return result;
        }
    }


    async SincronizarDIANGrupo(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: `Generar Sincronización DIAN Grupal`, mensaje: `Confirma que realizara la sincronización grupal de las facturas´?`}, height: 'auto', width: '40%',});
        const result = await firstValueFrom(dialogRef.afterClosed());
        if(result){
            let response = await this.srvc.post('generarSincronizacionDianGrupoConsumo', {grupalId: row.grupal_id}, {loader: true})
            if(this._snackBar.valError(response)) return;
            let dataParaDialogo:any = this.convetirDataDialog(response.payload);
            dataParaDialogo.proceso = 'Sincronización';
            dataParaDialogo.descripcion = 'Factura';
            if(dataParaDialogo.totalValidos > 0){
                dataParaDialogo.resultado = `Facturas Sinronizadas: ${dataParaDialogo.validosKeys.join(',')}`
            }
            const dialogRef = this.dialog.open(DialogFacturacionGrupalComponent, {data: dataParaDialogo, height: 'auto', width: '40%',});
        }
    }


    async procesar(row, grupalId = null) {
        console.log('row :::::::', row);
        console.log('empiezo :::::::');
        let validacion = await this.valifacionesFacturacion();
        console.log('no esperoo :::::::');
        if(validacion){
            await this.procesoFactura(row, grupalId);
        }
    }

    async procesoFactura(row, grupalId) {
        let grupos;
        if(grupalId){
            const [inicio, fin] = grupalId.split('-').map(Number);
            const longitud = fin - inicio + 1;
            grupos = Array.from(
                { length: longitud }, 
                (_, index) => inicio + index 
            );
            console.log('grupos ::::::::::::::::::::::::::', grupos);
        }
        this.srvc.csSrvc.showLoader();
        let response:any = await this.srvc.post(grupalId ? 'generarFacturacionGrupalPlano' : 'generarFacturaIndividual', {
            empresa: this.srvc.emp.empresa_id,
            tipoIdTercero: row.tipo_id_tercero,
            terceroId: row.tercero_id,
            tipoPago: "1",
            pedido: {pedido_cliente_id:this.srvc.emp.empresa_id === 'BQ'? 0 : -1, tipo_id_tercero: row.tipo_id_tercero,  tercero_id: row.tercero_id},
            documentos: [],
            facturaEspecial: grupalId ? true : row.grupo_id,
            documentoId: this.prefijoFacturacion?.id,   
            facturacionCosmitet: 0,
            grupos,
            grupalId
        });
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(response)) return;
        response = response.payload;
        this._snackBar.open('Se ha generado correctamente la factura');
        if(!grupalId){
            const dialogRef = this.dialog.open(DialogFacturaComponent, {data: response, height: 'auto', width: '40%',});
            dialogRef.afterClosed().subscribe(async result => {
                this.IrAListar(response);
            })
        } else {
            let dataParaDialogo:any = this.convetirDataDialog(response);
            dataParaDialogo.proceso = 'Facturación';
            dataParaDialogo.descripcion = 'Grupo';
            // Si hay facturas, calcula el rango para el mensaje final
            let validos = response.validos;
            if (dataParaDialogo.totalValidos > 0) {
                const facturasFiscales = dataParaDialogo.validosKeys
                    .map(key => validos[key].facturaFiscal)
                    .sort((a, b) => a - b);                    
                dataParaDialogo.prefijo = validos[dataParaDialogo.validosKeys[0]].prefijo;
                dataParaDialogo.rangoInicio = facturasFiscales[0];
                dataParaDialogo.rangoFin = facturasFiscales[facturasFiscales.length - 1];
                dataParaDialogo.resultado = `Total de ${dataParaDialogo.totalValidos} facturas generadas (de ${dataParaDialogo.prefijo}-${dataParaDialogo.rangoInicio} a ${dataParaDialogo.prefijo}-${dataParaDialogo.rangoFin}).`;
                
            }
            this.dialog.open(DialogFacturacionGrupalComponent, {data: dataParaDialogo, height: 'auto', width: '40%',});
        }
        await this.listarTemporales();
    }

    IrAListar(row){
        if(row.facturaFiscal || row.factura_fiscal)
            this.stepService.data = {step: 1, prefijo: row.prefijo,  facturaFiscal: row.facturaFiscal || row.factura_fiscal};
    }
    

    convetirDataDialog(response:any) {
        let responseData = response;
        responseData.validos = responseData.validos ?? {};
        const validosKeys = Object.keys(responseData.validos);
        const totalValidos = validosKeys.length;
        const totalInvalidos = Object.keys(responseData.invalidos).length;

        let dataParaDialogo: any = {
            ...responseData,
            validosKeys,
            totalValidos: totalValidos,
            totalInvalidos: totalInvalidos,
        };
        return dataParaDialogo;
    }

    async openUploadFile(facturacionIndcividual = true) {
        let columnas = [];
        if(facturacionIndcividual === false){
            let validacion = await this.valifacionesFacturacion();
            if(!validacion)
                return false;
            columnas = ['cedula', 'nombre'];
        }
            
        columnas = columnas.concat(['codigo', 'cantidad', 'lote', 'fecha_vencimiento', 'valor_unitario', 'iva']);
        const dialogRef = this.dialog.open(DialogExcelUploadNewComponent, {
            data: {ctrl: this, metodo: this.cargarPlanoProductos, columnas, title: 'Cargar productos a facturar',
            infoAdicional: {obtenerFarmacias: this.obtenerFarmacias}, 
            adicional: {facturacionIndcividual, documentoId: this.prefijoFacturacion?.id}
            }, disableClose: true, height: 'auto', width: '40%',
        });
        dialogRef.afterClosed().subscribe(async result => {
            await this.listarTemporales();
        });
        // this.cargarPlanoProductos(null, null);
    }


    async modificarProducto(data){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `Modificar Producto`, mensaje: `Esta seguro que desea modificar el producto $${data.valor_unitario} sera el nuevo valor para todos los registros del codigo ${data.codigo_producto}?`} });
        const result = await firstValueFrom(dialogRef.afterClosed());
        if(result == true){
            await this.modificacionProducto(data)
        }
    }

    async modificacionProducto(data){
        let response:any = await this.srvc.post('mofidicarProductosTemporalFactFarmacias', {
            grupoId: data.grupoId,
            valor: data.valor_unitario,
            codigoProducto: data.codigo_producto,
        }, {loader: true})
        if(this._snackBar.valError(response)) return;
        response = response.payload;
        this._snackBar.open('Se ha modificado correctamente el prodcuto');
    }

    async eliminarProducto(data){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `Eliminar Producto`, mensaje: `Esta seguro que desea eliminar este registro del producto ${data.codigo_producto}?`} });
        const result = await firstValueFrom(dialogRef.afterClosed());
        if(result == true){
            await this.elimiacionProducto(data)
        }
    }

    async elimiacionProducto(data){
        let response:any = await this.srvc.post('eliminararProductoTemporalFactFarmacias', {
            grupoId: data.grupoId,
            productoConsumoId: data.producto_consumo_id,
        }, {loader: true})
        if(this._snackBar.valError(response)) return;
        response = response.payload;
        this._snackBar.open('Se ha eliminado correctamente el prodcuto');
    }


    async verProductos(row){
        let campos = {grupoId: row.grupo_id, pagina: 1};
        let productos = await this.listarProductosConsumo(campos);
        let cols:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 50},
            {name: 'Producto', prop: 'descripcion', width: 200},
            {name: 'Lote', prop: 'lote', width: 20},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 40},
            {name: 'Cantidad', prop: 'cantidad', width: 15},
            {name: 'Valor Unitario', prop: 'valor_unitario', width: 50, editable: true, validacion: true, decimal: true},
            {name: '% IVA', prop: 'iva', width: 20},
            {name: 'Valor Total', width: 50, val: (row) => this.texto.price(row.total)},
        ];
        if(row.sw_facturacion == '0'){
            cols.push( {name: 'Opc', width: 3, editar: true, eliminable: true, validacion: true} );
        }
        const dialogRef = this.dialog.open(DialogDatatableComponent, {
            data: {data: 
                    productos, cols,
                    title: 'Productos cargados por archivo plano', 
                    paginado: true,
                    metodo: this.listarProductosConsumo, 
                    ctrl: this, 
                    campos,
                    tiposBusqueda: [
                        { text: "Todos", value: 0,},
                        { text: "Codigo", value: 1,},
                        { text: "Descripcion", value: 2,},
                        { text: "Lote", value: 3,},
                        
                    ],
                    metodoEditar: this.modificarProducto,
                    metodoEliminar: this.eliminarProducto,
                    validacionEditar: (row) => !(row.sw_facturacion == '0'),
                    validacionEliminar: (row) => !(row.sw_facturacion == '0'),
                },
            disableClose: true,
            height: 'auto',
            width: '80%',
        });
        console.log('productos :::::::::::::::::::::::', productos);
    }

    async listarProductosConsumo(data){
        this.srvc.csSrvc.showLoader();
        const listado = await this.srvc.get('listarProductosConsumo', { ...data });
        this.srvc.csSrvc.hideLoader();
        if(this._snackBar.valError(listado)) return [];
        return listado.payload;
    }

    async cargarPlanoProductos(productos, data){
        console.log('data :::::::::::::::::::::::', data);
        
        if(!data?.farmacia?.tercero_id || this.texto.isEmpty(data.nombreCorte) || this.texto.isEmpty(data.nombreCorte) || !productos.length){
            this._snackBar.open('Todos los campos son requeridos', 'e');
            return false;
        } else{
            this.srvc.csSrvc.showLoader();
            let response = await this.srvc.post(data.facturacionIndcividual === false ? 'subirArchivoGrupal' : 'subirArchivo', {productos, nombreCorte: data.nombreCorte, observacion: data.observacion, terceroId: data.farmacia.tercero_id, tipoIdTercero: data.farmacia.tipo_id_tercero});
            this.srvc.csSrvc.hideLoader();
            console.log('payload ::::::::::::::::::::::::', response);
            if(response?.payload?.invalidos && Object.keys(response.payload.invalidos).length){
                let dataParaDialogo:any = this.convetirDataDialog(response.payload);
                dataParaDialogo.proceso = 'Cargue Plano';
                dataParaDialogo.descripcion = 'Codigo';
                dataParaDialogo.mostrarValidos = false;
                const dialogRef = this.dialog.open(DialogFacturacionGrupalComponent, {data: dataParaDialogo, height: 'auto', width: '50%',});
                return false;
            } else {
                if(this._snackBar.valError(response)) return false;
                if(data.facturacionIndcividual === false){
                    if(response?.payload.grupalId){
                        // this._snackBar.open('Productos cargados correctamente. Facturando ...');
                        // await this.procesoFactura({
                        //     tercero_id: data.farmacia.tercero_id,
                        //     tipo_id_tercero: data.farmacia.tipo_id_tercero
                        // }, response?.payload.grupalId);
                    } 
                } else {
                    this._snackBar.open('Productos cargados correctamente.');
                }
                return true;
            }
        }
    }


    async obtenerFarmacias(terminoBusqueda){
        console.log('terminoBusqueda ::::::::::::::::::', terminoBusqueda);
        let response = await this.srvc.get('listarClientesGeneral', {terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        return response.payload;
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
        this.form.descargarArchivo(response.payload.pdf);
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
