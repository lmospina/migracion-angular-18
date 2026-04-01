import { Component, OnInit, Inject, ViewChild, NgModule , ViewEncapsulation } from '@angular/core';
import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { I002Service } from '../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { TabChangeService } from 'src/app/helpers_g/tabsChange';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { DialogXmlUploadComponent } from '../../../../../component_utilities/dialog-xml-upload/dialog-xml-upload.component';
import { CommonModule, CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-i002',
  templateUrl: './i002.component.html',
  styleUrls: ['./i002.component.scss'],
  providers: [CurrencyPipe], // Agrega el filtro CurrencyPipe a los providers
  
})

export class I002Component implements OnInit {

    // -------------------------- Estilo -------------------------- \\

    chipStylesConInfo = {
        'width': 'max-content',
        'display': 'block',
        'text-align': 'center',
        'min-width': '800px',
        'background': 'hsl(223, 61%, 47%)',
        'color': 'white'
    };


    chipStylesSinInfo = {
        'width': 'max-content',
        'display': 'block',
        'text-align': 'center',
        'min-width': '800px'
    };

    // -------------------------- Variables + Constructor -------------------------- \\

    @ViewChild('productosIngresadosTab') productosIngresadosTab: any;
    @ViewChild('productosXAutorizarTab') productosXAutorizarTab: any;

    data = null;
    config  = {ctrl: this}
    opened_: boolean;
    infoProdXAuto: any

    listaProveedores = []
    valueListaProveedores: any
    tiposBusqueda = [{ viewValue: 'Normal', value: 1},{ viewValue: 'Legalizacion Clientes', value: 2},{ viewValue: 'Legalizacion Farmacia', value: 3}]
    valueTipoIngreso: any = 1
    tipoPedido: boolean = false;
    observacion: string = ''
    listaClientes: any[] = [];
    valueCliente: any = null
    index: any = 0;
    tabs: any[] = [];
    listaOrdenCompraProveedor: any = []
    valueOrdenesCompra: any
    tablaProductos: any = {cols: [], allColumns: [] }
    listaDetalleOrdenCompra: any[] = []
    listaGetDocTempotal: any
    parametrosRetencion: any
    valueFarmacia: any = null
    bodegasFarmacia:any
    entrar: any

    listaProductos: any[] = []
    valueProductos: any = null
    validaButtons: boolean = true

    gravamen: any = 0
    cantidadTotal: any = 0
    valorSubtotal: any = 0
    valorTotal: any = 0
    valorRetFte: any = 0
    valorRetIca: any = 0
    valorRetIva: any = 0
    imptoCree: any = 0
    total: any = 0

    buttonXAprobar: boolean = true
    validaDuplicados: boolean = false

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        public _dialog: NgDialogAnimationService,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private tabChangeService: TabChangeService,
        private comunicacionesService:ComunicacionesService,

    ) { this.data = this.router.getCurrentNavigation().extras.state
        this.tabs.push({ index: 0, title: 'Productos Ingresados', tabKey: 'step1'})
        this.tabs.push({ index: 1, title: 'Pendientes X Autorizar', tabKey: 'step2' })
    }


    // -------------------------- Funcionalidades -------------------------- \\

    async ngOnInit(): Promise<void>  {
        console.log("this.data -------------------------------------- ", this.data);
        this.bodegasFarmacia = JSON.parse(localStorage.getItem("bodegasFarmacias"));
        await this.listarParametrosRetencion()
        if (this.data.doc_tmp_id != null && this.data.doc_tmp_id !="" && this.data.doc_tmp_id !=undefined && this.data.validaGD == true) {
            await this.valida()
            await this.listarProveedores('', this.data.codigo_proveedor_id)
            this.valueListaProveedores = this.listaProveedores[0]
            await this.listarOrdenCompraProveedor(this.data.orden)
            this.valueOrdenesCompra = this.listaOrdenCompraProveedor.find(item => item.numero_orden === this.data.orden)
            this.observacion = this.valueOrdenesCompra?.observacion_contrato + ' - ' + this.valueOrdenesCompra?.observacion
            await this.listarGetDocTemporal(this.data.orden)
            if (this.productosIngresadosTab) {
                Object.assign(this.data, { valueListaProveedores: this.valueListaProveedores });
                Object.assign(this.data, { valueOrdenesCompra: this.valueOrdenesCompra });
                Object.assign(this.data, { valueTipoIngreso: this.valueTipoIngreso });
                Object.assign(this.data, { observacion: this.observacion });
                this.productosIngresadosTab.listarDetalleOrdenCompra();
                this.productosXAutorizarTab.ngOnInit();
                // this.valida()
            }
            await this.listarProductosTabla()
        }
        Object.assign(this.data, { valueListaProveedores: this.valueListaProveedores });
        Object.assign(this.data, { valueOrdenesCompra: this.valueOrdenesCompra });
        Object.assign(this.data, { valueTipoIngreso: this.valueTipoIngreso });
        Object.assign(this.data, { observacion: this.observacion });

        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
        // this.bodegasFarmacia = JSON.parse(localStorage.getItem("bodegasFarmacias"));
        this.bodegasFarmacia.forEach(item => {
            item.descripcion = item.empresa + ' ' + item.descripcion
        });
        this.productosXAutorizarTab.listarProductosPorAutorizar();
        this.productosIngresadosTab.listarDetalleOrdenCompra();
        await this.listarProductosTabla()
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
        this.data[campo] = $event
        if (campo == 'valueListaProveedores') {
            await this.listarOrdenCompraProveedor('', true)
        }else if(campo == 'valueOrdenesCompra'){
            this.observacion = this.valueOrdenesCompra?.observacion_contrato + ' - ' + this.valueOrdenesCompra?.observacion
            this.data.observacion = this.observacion
            await this.listarGetDocTemporal(this.valueOrdenesCompra.descripcion)
            if (this.productosIngresadosTab) {
                this.productosIngresadosTab.listarDetalleOrdenCompra();
                this.productosXAutorizarTab.listarProductosPorAutorizar();
            }
            await this.listarProductosTabla()
        }
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }

    tabChange(event) {
        const tab = this.tabs[event.index];
        this.index = event.index
        // this.tabChangeService.changeTab(event.index);
        if (event.index === 0 && this.productosIngresadosTab) {
            this.productosIngresadosTab.ngOnInit(); // Llama al método interno de la pestaña 1
        } else if (event.index === 1 && this.productosXAutorizarTab) {
            this.productosXAutorizarTab.ngOnInit(); // Llama al método interno de la pestaña 2
        }
    }

    validarButtons(){

        if (this.listaProductos) {
            if (this.listaProductos.length <= 0) {
                this.valida()
                return false
            }else{
                this.valida()
                return true
            }
        }else{
            return false
        }
    }

    validarValor(cantidadProducto: number, cantidad: number): boolean {
        if (cantidadProducto > 0 && cantidadProducto < cantidad) {
          return false;
        } else if (cantidadProducto === 0) {
          this.entrar = "La Cantidad debe ser menor a ";
          return true;
        } else {
          this.entrar = "La Cantidad debe ser mayor a 0 y menor que ";
          return true;
        }
    }

    atras(){
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    async recargarDatos(){
        this.data.validaGD = false
        await this.ngOnInit()
    }

    valida(){
        this.comunicacionesService.data$?.subscribe((data) => {
            this.infoProdXAuto = data;

            if (this.infoProdXAuto?.length > 0) {
                this.buttonXAprobar = false
                return false
            }
            this.buttonXAprobar = true
            return true
        });
    }

    async crearDocFacturar(){
        let obj = {
            recepciones: this.listaProductos,
            data: this.data,
            gravamen: this.gravamen,
            cantidadTotal: this.cantidadTotal,
            valorSubtotal: this.valorSubtotal,
            valorTotal: this.valorTotal,
            tipoPedido: this.tipoPedido
        }

        console.log("crearDocFacturar ----------------------- ", obj);
        
        // Convertir el array de productos en un objeto agrupado por código_producto
        const gruposPorCodigoProducto = this.listaProductos.reduce((acumulador, productoActual) => {
            // Si el acumulador no tiene una clave para este código_producto, añádela
            if (!acumulador[productoActual.codigo_producto]) {
            acumulador[productoActual.codigo_producto] = [];
            }
        
            // Añadir el producto actual al grupo correspondiente
            acumulador[productoActual.codigo_producto].push(productoActual);
        
            return acumulador;
        }, {});
        
        // Transformar el objeto agrupado en un array de objetos, manteniendo solo un producto por código
        const productosUnicos = Object.values(gruposPorCodigoProducto).map(group => group[0]);
        
        console.log("productosUnicos --------------------- ", productosUnicos);
        let obj2 = {
            productosUnicos: productosUnicos,
            docTmpId: this.data.listaGetDocTempotal.doc_tmp_id,
            ordenId: this.data.valueOrdenesCompra.numero_orden,
        }

      
        // return this.listaProveedores = response.payload;
  

        const dialogRef = this._dialog.open(crearDocumentoFacturar, {
            data: obj,
            maxWidth: '38vw',
            maxHeight: '70vh',
            height: '100%',
            width: '100%',
            animation: { to: 'top' }
            // disableClose: false,
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log("crearDocumentoFacturar ------------------------- ", result);

            this.service.comunicacionesService.showLoader()
            const response = await this.service.post('unificarDetalleOrdenCompra', obj2);
            this.service.comunicacionesService.hideLoader()
            if(this._snackBar.valError(response)) return;

            // aqui colocar unificar detalle oc

            setTimeout(() => {
                this._snackBar.open("SE CREO EL DOCUMENTO CORRECTAMENTE...")
            }, 2000);

            setTimeout(() => {
                var response_html = result.documentoArchivo.replace('.pdf', '.html')
                let namePdf = '../../../../assets/documents_generated/generals/'+response_html
                window.open(namePdf, '_blank')
                this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
            }, 4000);
            
            setTimeout(() => {
                this._snackBar.open("SE CREO LA FACTURACION CORRECTAMENTE...")
            }, 2000);
    
    
            setTimeout(() => {
                var response_html = result.facturacionArchivo.replace('.pdf', '.pdf')
                let namePdf = '../../../../assets/documents_generated/generals/'+response_html
                window.open(namePdf, '_blank')
                this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
            }, 4000);


            this.limpiarDatos()
        })
    }


    async renderGetDocItemTemporal(){

        this.gravamen = 0
        this.cantidadTotal = 0
        this.valorSubtotal = 0
        this.valorTotal = 0
        this.total = 0
        
        this.listaProductos.forEach(data => {
            this.gravamen += parseFloat(data.iva_total)
            this.cantidadTotal += parseFloat(data.cantidad)
            this.valorSubtotal += parseFloat(data.valor_total)
            this.valorTotal += parseFloat(data.total_costo)
        });

        this.valorRetFte = (this.valorSubtotal * (this.listaGetDocTempotal.porcentaje_rtf/100));
        this.valorRetIca = this.valorSubtotal * (this.listaGetDocTempotal.porcentaje_ica/1000);
        this.valorRetIva = this.gravamen * (this.listaGetDocTempotal.porcentaje_reteiva/100);
        this.imptoCree = this.valorSubtotal * (this.listaGetDocTempotal.porcentaje_cree/100);

        var validacio_RT= (this.parametrosRetencion.sw_rtf === '2' || this.parametrosRetencion.sw_rtf === '3')
        this.valorRetFte= ( (validacio_RT==true) && (this.valorSubtotal >= parseFloat(this.parametrosRetencion.base_rtf) ) )?this.valorRetFte:0
        this.valorRetIca= ( (validacio_RT==true) && (this.valorSubtotal >= parseFloat(this.parametrosRetencion.base_ica) ) )?this.valorRetIca:0
        this.valorRetIva= ( (validacio_RT==true) && (this.valorSubtotal >= parseFloat(this.parametrosRetencion.base_reteiva) ) )?this.valorRetIva:0
        this.imptoCree= (this.imptoCree)?this.imptoCree:0;

        this.valorTotal = (((((this.valorSubtotal + this.gravamen) - this.valorRetFte) - this.valorRetIca) - this.valorRetIva) - this.imptoCree);
    }

    async limpiarDatos(){
        this.valueCliente = undefined
        this.valueListaProveedores = undefined
        this.valueOrdenesCompra = undefined
        this.valueProductos = undefined
        this.valueTipoIngreso = 1
        this.listaProductos = null
        this.listaDetalleOrdenCompra = null
        this.listaGetDocTempotal = null
        this.gravamen = 0
        this.cantidadTotal = 0
        this.valorSubtotal = 0
        this.valorTotal = 0
        this.valorRetFte = 0
        this.valorRetIca = 0
        this.valorRetIva = 0
        this.imptoCree = 0
        this.total = 0
        this.data.valueListaProveedores = this.valueListaProveedores
        this.data.valueOrdenesCompra = this.valueOrdenesCompra
        this.data.valueTipoIngreso = this.valueTipoIngreso
        this.data.observacion = this.observacion
        this.productosIngresadosTab.limpiarDatos();
        this.productosXAutorizarTab.limpiarDatos();
        // this.recargarDatos()
    }

    async validarProductos(productos) {
        const uniqueKeys = new Set();
      
        for (const producto of productos) {
          const key = `${producto.codigo_producto}-${producto.lote}-${producto.fecha_vencimiento}-${producto.descripcion}`;
          if (uniqueKeys.has(key)) {
            this._snackBar.open("Se ha encontrado un duplicado, por favor comunicarse con soporte para la validacion", "e")
            this.validaDuplicados = true
            return; // Si se encuentra un duplicado, se detiene la función
          }
          uniqueKeys.add(key);
        }
        this.validaDuplicados = false
    }


    // -------------------------- Tabla -------------------------- \\

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 60},
            {name: 'Descripcion', prop: 'descripcion', width: 200},
            {name: 'Lote', prop: 'lote', width: 80},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Cantidad', prop: 'cantidad', width: 80},
            {name: 'Valor IVA', prop: 'iva', width: 80},
            {name: '% Gravament', prop: 'porcentaje_gravamen', width: 80},
            {name: 'Valor Total', prop: 'valor_total', width: 80},
            {name: 'Opcion', width: 80}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }

    // -------------------------- Servicios -------------------------- \\

    async listarProveedores(terminoBusqueda, proveedor = null){

        let obj

        if (proveedor != null) {
            obj = {
                terminoBusqueda: terminoBusqueda,
                codigoProveedorId: proveedor
            }
        }else{
            obj = {
                terminoBusqueda: terminoBusqueda
            }
        }

        const response = await this.service.get('listarProveedores', obj);
        if(this._snackBar.valError(response)) return;
        return this.listaProveedores = response.payload;
    }

    async listarGetDocTemporal(ordenPedidoId){
        const response = await this.service.get('listarGetDocTemporal', {ordenPedidoId});
        if(this._snackBar.valError(response)) return;
        this.listaGetDocTempotal = response.payload[0];

        // this.valorRetFte = this.listaGetDocTempotal?.porcentaje_rtf
        // this.valorRetIca = this.listaGetDocTempotal?.porcentaje_ica
        // this.valorRetIva = this.listaGetDocTempotal?.porcentaje_reteiva
        // this.imptoCree = this.listaGetDocTempotal?.porcentaje_cree

        Object.assign(this.data, { listaGetDocTempotal: this.listaGetDocTempotal });
        if (response.payload.length > 0) {
            this.valueTipoIngreso = this.listaGetDocTempotal.tipo_ingreso;
            this.tipoPedido = this.listaGetDocTempotal.multiple
            if (this.valueTipoIngreso == 2) {
                this.obtenerClientes(this.listaGetDocTempotal.cot_tercero_id)
            }else if (this.valueTipoIngreso == 3) {
                this.valueFarmacia = this.bodegasFarmacia.find(item => item.frm == this.listaGetDocTempotal.ped_farmacia);
            }
        }else{
            this.valueTipoIngreso = 1
            this.tipoPedido = false
        }
    }

    async obtenerClientes(terminoBusqueda){
        let data = [];
        let bodegasPedidos = JSON.parse(localStorage.getItem('bodegasPedidos'));
        let response = await this.service.obtenerClientes({terminoBusqueda, empresa: this.tipoPedido ? (bodegasPedidos.find(el => el.empresa_id != this.service.emp.empresa_id))?.empresa_id : null });
        if(this._snackBar.valError(response)) return [];
        response.payload.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '153') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);
        });
        this.listaClientes = data
        if (this.listaClientes.length === 1) {
            this.valueCliente = this.listaClientes[0]
        }
        return data;
    }

    async listarOrdenCompraProveedor(terminoBusqueda, valida: any = null){


        let obj = {
            prefijo: this.data.prefijo,
            codigo_proveedor_id: this.valueListaProveedores.id,
            bloquearEstados: true,
            termino_busqueda: terminoBusqueda,
            valida: valida
        }
        console.log("listarOrdenCompraProveedor ++++++++++++++++++++++ ", obj);

        const response = await this.service.listarOrdenCompraProveedor(obj);
        if(this._snackBar.valError(response)) return [];
        this.listaOrdenCompraProveedor = response.payload
    }

    async listarDetalleOrdenCompra(){
        const response = await this.service.listarDetalleOrdenCompra({ordenCompra: this.valueOrdenesCompra.numero_orden});
        if(this._snackBar.valError(response)) return [];
        this.listaDetalleOrdenCompra = response.payload
        Object.assign(this.data, { listaDetalleOrdenCompra: this.listaDetalleOrdenCompra });
    }

    async deleteGetDocTemp(){
        let obj = {
            itemId: '-1',
            tipoDelete: 2,
            ordenPedidoId: this.valueOrdenesCompra.descripcion,
            docTmpId: this.listaGetDocTempotal.doc_tmp_id
        }

        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: 'Desea eliminar el documento?'},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                const response = await this.service.post('deleteGetDocTemp', obj);
                if(this._snackBar.valError(response)) return [];
                if (!response.error) {
                    this._snackBar.open('Se elimino el documento correctamente', 's')
                    delete this.data.validaTabla
                    await this.listarGetDocTemporal(this.valueOrdenesCompra.descripcion)
                    this.productosIngresadosTab.ngOnInit();
                    this.productosXAutorizarTab.ngOnInit();
                    this.productosIngresadosTab.listarDetalleOrdenCompra();
                    this.listarProductosTabla()
                }
            }
        })
    }

    async newDocTemp(){
        let obj = {
            ordenPedidoId: this.valueOrdenesCompra.descripcion,
            bodegasDocId: this.data.bodegas_doc_id,
            observacion: this.observacion,
            cliente: this.valueCliente && this.valueCliente.contrato_cliente_id ? this.valueCliente.contrato_cliente_id : null,
            farmacia: this.valueFarmacia && this.valueFarmacia.frm ? this.valueFarmacia.frm : null,
            multiple: this.tipoPedido,
            helpers: 'I002',
            tipoIgreso: this.valueTipoIngreso
        }

        if (this.valueTipoIngreso == 1) {
            obj.farmacia = null
            obj.cliente = null
            obj.multiple = null
        }else if (this.valueTipoIngreso == 2) {
            obj.farmacia = null
        }else if (this.valueTipoIngreso == 3) {
            obj.cliente = null
        }

        const response = await this.service.post('newDocTemp', obj);
        if(this._snackBar.valError(response)) return [];
        if (!response.error) {
            this._snackBar.open('Se creo el temporal correctamente', 's')
            this.productosIngresadosTab.ngOnInit();
            this.productosXAutorizarTab.ngOnInit();
            await this.listarGetDocTemporal(this.valueOrdenesCompra.descripcion)
            this.productosIngresadosTab.listarDetalleOrdenCompra();
        }

    }

    async eliminarProductoTabla(obj){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Desea eliminar el siguiente producto?', mensaje: obj.descripcion},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                const response = await this.service.post('eliminarProductoMovimientoBodegaTemporal', {itemId: obj.item_id})
                if(this._snackBar.valError(response)) return [];
                if (!response.error) {
                    this._snackBar.open('Se elimino producto correctamente', 's')
                    await this.listarProductosTabla()
                    this.data.validaTabla = []
                    this.productosIngresadosTab.listarDetalleOrdenCompra();
                }
            }
        })


    }

    async listarProductosTabla(){

        if (this.data.valueOrdenesCompra != undefined) {
            const response = await this.service.get('listarGetItemsDocTemporal', {ordenPedidoId: this.valueOrdenesCompra.descripcion});
            if(this._snackBar.valError(response)) return [];
            if (!response.error) {
                this.listaProductos = response.payload
                this.inicializarTabla()
                this.tabla.resizeTable(200);

                if (this.listaProductos.length > 0) {
                    await this.validarProductos(this.listaProductos)
                    Object.assign(this.data, { validaTabla: this.listaProductos });

                    if (this.data.doc_tmp_id != null && this.data.doc_tmp_id !="" && this.data.doc_tmp_id !=undefined) {

                        if (this.productosIngresadosTab) {
                            this.productosIngresadosTab.ngOnInit();
                        }

                    }else{
                        this.productosIngresadosTab.listarDetalleOrdenCompra();
                    }
                    console.log("Cuando entra aqui  -------------------------------------- ");
                    
                    this.renderGetDocItemTemporal()
                }else{
                    this.gravamen = 0
                    this.cantidadTotal = 0
                    this.valorSubtotal = 0
                    this.valorTotal = 0
                    this.valorRetFte = 0
                    this.valorRetIca = 0
                    this.valorRetIva = 0
                    this.imptoCree = 0
                    this.total = 0
                }
            }
        }
    }

    async listarParametrosRetencion()
    {
        const response = await this.service.get('listarParametrosRetencion', {});
        if(this._snackBar.valError(response)) return [];
        this.parametrosRetencion = response.payload[0];
    }

    async crearDocumento(){
        // this.limpiarDatos()
        let obj = {
            docTempId: this.listaGetDocTempotal.doc_tmp_id,
            ordenPedidoId: this.valueOrdenesCompra.descripcion,
            bodegas_pedidos: JSON.parse(localStorage.getItem('bodegasPedidos')),
            nombreUsuario: JSON.parse(localStorage.getItem('data')).nombreUsuario,
            tipoPedido: this.tipoPedido
        }

        
        this._snackBar.open("Se encuentra en proceso espere ......")
        this.service.comunicacionesService.showLoader();
        const response = await this.service.post('execCrearDocumento', obj);
        this.service.comunicacionesService.hideLoader();
        if (this._snackBar.valError(response)) return;
        this.service.comunicacionesService.showLoader();
        await this.generarPDF_Autorizacion(response.payload);
        this.service.comunicacionesService.hideLoader();
        console.log("veamos el response >>> ", response);


        // Convertir el array de productos en un objeto agrupado por código_producto
        const gruposPorCodigoProducto = this.listaProductos.reduce((acumulador, productoActual) => {
            // Si el acumulador no tiene una clave para este código_producto, añádela
            if (!acumulador[productoActual.codigo_producto]) {
            acumulador[productoActual.codigo_producto] = [];
            }
        
            // Añadir el producto actual al grupo correspondiente
            acumulador[productoActual.codigo_producto].push(productoActual);
        
            return acumulador;
        }, {});
        
        // Transformar el objeto agrupado en un array de objetos, manteniendo solo un producto por código
        const productosUnicos = Object.values(gruposPorCodigoProducto).map(group => group[0]);
        
        console.log("productosUnicos --------------------- ", productosUnicos);
        let obj2 = {
            productosUnicos: productosUnicos,
            docTmpId: this.data.listaGetDocTempotal.doc_tmp_id,
            ordenId: this.data.valueOrdenesCompra.numero_orden,
        }

        this.service.comunicacionesService.showLoader()
        const responseU = await this.service.post('unificarDetalleOrdenCompra', obj2);
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(responseU)) return;


        if (this.valueTipoIngreso == 1) {
            
            setTimeout(() => {
                this._snackBar.open("SE CREO EL DOCUMENTO CORRECTAMENTE...")
                this.limpiarDatos()
            }, 2000);
  
            var response_html = response.payload.namePdf.replace('.pdf', '.html')
            let namePdf = '../../../../assets/documents_generated/generals/'+response_html
            window.open(namePdf, '_blank')

            this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
        }else if (this.valueTipoIngreso == 2) {

            setTimeout(() => {
                this._snackBar.open("SE CREO EL DOCUMENTO CORRECTAMENTE Y EL No DE COTIZACION ES "+ response.payload.numero_cotizacion + "...")
                this.limpiarDatos()
            }, 2000);

            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: 'Mensaje del Sistema', mensaje: 'Se creo la cotizacion de la legalización: No '+ response.payload.numero_cotizacion, _quitarBotones:true},
            });

            dialogRef.afterClosed().subscribe(async result => {
                console.log("Todo Ok");

            })

            setTimeout(() => {
                var response_html = response.payload.namePdf.replace('.pdf', '.html')
                let namePdf = '../../../../assets/documents_generated/generals/'+response_html
                window.open(namePdf, '_blank')
            }, 4000);
            this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
        }else if (this.valueTipoIngreso == 3){
            this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
        }
    }

    async generarPDF_Autorizacion(parametros)
    {
        var obj = {
            prefijo: parametros.prefijo,
            numero: parametros.numero,
        }
        const autorizacion_bodega_pdf = await this.service.get('crearHtmlAutorizacion', obj);
        // if (this._snackBar.valError(autorizacion_bodega_pdf)) return;
        console.log("autorizacion_bodega_pdf >>>>>>>> ",autorizacion_bodega_pdf);
        if (autorizacion_bodega_pdf.error==true) return;
        var response_html = autorizacion_bodega_pdf.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')
        return true;
    }
}

@Component({
    selector: 'app-crear-documento-facturar',
    templateUrl: './crear-documento-facturar.component.html',
    styleUrls: ['./i002.component.scss']
})


export class crearDocumentoFacturar implements OnInit {

    fechaFactura: any
    fechaRadicacion: any
    fechaVencimiento: any
    numeroFactura: any
    valorTtalFactura: any = 0
    ttalDescuento: any = 0
    obseracionDoc: String = ''
    observacionFac: String = ''

    constructor(public dialogRef: MatDialogRef<crearDocumentoFacturar>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: MatDialog,
        public _dialog: NgDialogAnimationService,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private service: I002Service,
    ) {}

    ngOnInit(): void {
        console.log("paso por aqui crearDocumentoFacturar ----------------------------------- ", this.data);

        this.obseracionDoc = this.data.data.observacion
        this.valorTtalFactura = this.data.valorTotal
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode);
        const pattern = /^[0-9]*$/;
        if (!pattern.test(inputChar)) {
          event.preventDefault();
        }
    }

    async openUploadFile(){
        let columnas = ['codigo', 'cantidad'];
        const dialogRef = this.dialog.open(DialogXmlUploadComponent, {
            data: {ctrl: this, metodo: this.cargarPlanoProductos, columnas, title: 'Cargar XML de factura electronica'} , disableClose: true
        });

        dialogRef.afterClosed().subscribe(async result => {
            // console.log('result *******************************', result);
            // if(result?.response?.invalidos?.length){
            //     const dialogRef = this.dialog.open(ErroresArchivoPlanoFarmacias, {
            //         data: {invalidos: result.response.invalidos}
            //     });
            //     dialogRef.afterClosed().subscribe(async result => {});
            // }

            // if(result?.response?.validos){
            //     this.pedido.esTemporal = true;
            //     this._snackBar.open(`Se cargaron ${result.response.validos} pruebas satisfactoriamente`);
            //     let detalle = await this.consultarDetallePedidoTemporal();
            //     this.pedido.productos = detalle;
            //     this.inicializarTabla();
            // }
        });

    }

    async insertarFacturaProveedor(){

        var fechaFactura = new Date(this.fechaFactura);
        var fechaVencimiento = new Date(this.fechaVencimiento);
        var fechaRadicacion = new Date(this.fechaRadicacion);

        let fFactura = new Date(fechaFactura.getFullYear() + 0, fechaFactura.getMonth() + 1, fechaFactura.getDate() + 1); //31 de diciembre de 2015
        let fVencimiento = new Date(fechaVencimiento.getFullYear() + 0, fechaVencimiento.getMonth() + 1, fechaVencimiento.getDate() + 1); //30 de noviembre de 2014
        let fRadicacion = new Date(fechaRadicacion.getFullYear() + 0, fechaRadicacion.getMonth() + 1, fechaRadicacion.getDate() + 1);


        if (fFactura > fVencimiento) {
            this._snackBar.open("La Fecha de Vencimiento no puede ser menor a la Fecha Factura" , "w")
            return
        }

        if (fFactura > fRadicacion) {
            this._snackBar.open("La Fecha de Radicacion no puede ser menor a la Fecha Factura", "w");
            return
        }

        if (this.numeroFactura == undefined || this.numeroFactura?.trim() == "") {
            // this._snackBar.open("Debe digitar el Numero de Factura", "w")
            this.validarNumeroFactura()
            return
        }

        if (parseInt(this.ttalDescuento) < 0) {
            this._snackBar.open("No es posible valores negativos en el Descuento", "w");
            return;
        }

        if (this.ttalDescuento === "") {
            this.ttalDescuento = 0;
        }

        if (parseInt(this.valorTtalFactura) < 0 || this.valorTtalFactura === "") {
            // this._snackBar.open("El valor de la factura minimo debe ser 0", "w");
            this.validarNumeroFactura()
            return;
        }

        if (parseInt(this.ttalDescuento) > parseInt(this.valorTtalFactura)) {
            this._snackBar.open("El Descuento no debe superar el valor de la Factura", "w");
            return;
        }

        if ( this.observacionFac === undefined || (this.observacionFac).trim() === "") {
            this._snackBar.open("Debe Ingresar una Observacion", "w");
            return;
        }

        if ((this.observacionFac).length <= 6) {
            this._snackBar.open("La Observacion debe contener mas de 6 caracteres", "w");
            return;
        }

        var parametros = {
            recepciones: this.data.recepciones,
            fechaFactura: this.fechaFactura,
            fechaVencimiento: this.fechaVencimiento,
            fechaRadicacion: this.fechaRadicacion,
            totalFactura: this.valorTtalFactura,
            numeroFactura: this.numeroFactura,
            totalDescuento: this.ttalDescuento,
            descripcionFactura: this.observacionFac,
            descripcionFija: this.obseracionDoc,
            nombreUsuario: JSON.parse(localStorage.getItem('data')).nombreUsuario,
        };

        

        const response = await this.crearDocumento()

        // setTimeout(() => {
        //     this._snackBar.open("SE CREO EL DOCUMENTO CORRECTAMENTE...")
        // }, 2000);

        // setTimeout(() => {
        //     if (this._snackBar.valError(response)) return;
        //     var response_html = response.payload.namePdf.replace('.pdf', '.html')
        //     let namePdf = '../../../../assets/documents_generated/generals/'+response_html
        //     window.open(namePdf, '_blank')
        // }, 4000);
        // this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
        
        let datos = await this.recorreProductos(parametros, response.payload.recepcion_parcial_id)
        
        const responseF = await this.ingresarFactura(datos)

        // setTimeout(() => {
        //     console.log("entra en abrir pdf facturacion ------------------------------------- ");
        //     let namePdf = '../../../../assets/documents_generated/generals/'+responseF.payload.namePdf
        //     var response_html = namePdf.replace('.pdf', '.pdf')
        //     window.open(response_html, '_blank')
        // }, 4000);

        // setTimeout(() => {
        //     this._snackBar.open("SE CREO LA FACTURACION CORRECTAMENTE...")
        // }, 2000);


        // setTimeout(() => {
        //     if (this._snackBar.valError(responseF)) return;
        //     var response_html = responseF.payload.namePdf.replace('.pdf', '.pdf')
        //     let namePdf = '../../../../assets/documents_generated/generals/'+response_html
        //     window.open(namePdf, '_blank')
        // }, 4000);

        let archivos = {
            documentoArchivo:  response.payload.namePdf,
            facturacionArchivo:  responseF.payload.namePdf
        }
        this.dialogRef.close(archivos)
    }

    totalFacturaValida: boolean = true;
    numeroFacturaValida: boolean = true;


    validarTotalFactura() {
        // Lógica de validación aquí
        // Asigna true a fechaFacturaValida si la fecha es válida, de lo contrario, asigna false
        if (parseInt(this.valorTtalFactura) < 0 || this.valorTtalFactura === "") {
            this._snackBar.open("El valor de la factura minimo debe ser 0", "w");
            this.totalFacturaValida = false/* tu lógica de validación */
            // return;
        }else
            this.totalFacturaValida = true

    }

    validarNumeroFactura() {
        // Lógica de validación aquí
        // Asigna true a fechaFacturaValida si la fecha es válida, de lo contrario, asigna false
        if (this.numeroFactura == undefined || this.numeroFactura?.trim() == "") {
            this._snackBar.open("Debe digitar el Numero de Factura", "w")
            this.numeroFacturaValida = false
            // return
        }else
            this.numeroFacturaValida = true
    }


    async recorreProductos(datos,recepcion_parcial_id){
        let i = 0

        datos.recepciones.forEach(function(data) {
            datos.recepciones[i].recepcion_parcial = recepcion_parcial_id;
            i++;
        });
        datos
        return datos
    }

    async ingresarFactura(obj){
        this.service.comunicacionesService.showLoader()
        const response = await this.service.ingresarFactura(obj);
        this.service.comunicacionesService.hideLoader()
        // if(this._snackBar.valError(response)) return [];
        console.log("ingresarFactura ----------------------------------------- ", response);

        let namePdf = '../../../../assets/documents_generated/generals/'+response.payload.namePdf

        // setTimeout(() => {
        //     this._snackBar.open("SE CREO LA FACTURACION CORRECTAMENTE...")
        // }, 2000);

        // setTimeout(() => {
        //     var response_html = namePdf.replace('.pdf', '.pdf')
        //     window.open(response_html, '_blank')
        // }, 4000);

        return response
        // this.listaOrdenCompraProveedor = response.payload
    }

    async crearDocumento(){
        this.service.comunicacionesService.showLoader()
        let obj = {
            docTempId: this.data.data.listaGetDocTempotal.doc_tmp_id,
            ordenPedidoId: this.data.data.valueOrdenesCompra.descripcion,
            bodegas_pedidos: JSON.parse(localStorage.getItem('bodegasPedidos')),
            nombreUsuario: JSON.parse(localStorage.getItem('data')).nombreUsuario,
            tipoPedido: this.data.tipoPedido
        }

        const response = await this.service.post('execCrearDocumento', obj);
        this.service.comunicacionesService.hideLoader()
        await this.generarPDF_Autorizacion(response.payload)

        let namePdf = '../../../../assets/documents_generated/generals/'+response.payload.namePdf
        // if (this.data.data.valueTipoIngreso == 1) {

        //     setTimeout(() => {
        //         this._snackBar.open("SE CREO EL DOCUMENTO CORRECTAMENTE...")
        //     }, 2000);

        //     setTimeout(() => {
        //         var response_html = namePdf.replace('.pdf', '.html')
        //         window.open(response_html, '_blank')
        //     }, 4000);
            
        // }else if (this.data.data.valueTipoIngreso == 2) {

        //     setTimeout(() => {
        //         this._snackBar.open("SE CREO EL DOCUMENTO CORRECTAMENTE Y EL No DE COTIZACION ES "+ response.payload.numero_cotizacion + "...")
        //     }, 2000);

        //     const dialogRef = this.dialog.open(DialogConfirmarComponent, {
        //         data: {title: 'Mensaje del Sistema', mensaje: 'Se creo la cotizacion de la legalización: No '+ response.payload.numero_cotizacion, _quitarBotones:true},
        //     });

        //     dialogRef.afterClosed().subscribe(async result => {
        //         console.log("Todo Ok");

        //     })

        //     setTimeout(() => {
        //         var response_html = namePdf.replace('.pdf', '.html')
        //         window.open(response_html, '_blank')
        //     }, 4000);

        // }else if (this.data.data.valueTipoIngreso == 3){
        //     return response
        // }

        return response
    }

    async generarPDF_Autorizacion(parametros)
    {
        var obj = {
            prefijo: parametros.prefijo,
            numero: parametros.numero,
        }
        const autorizacion_bodega_pdf = await this.service.get('crearHtmlAutorizacion', obj);
        if (this._snackBar.valError(autorizacion_bodega_pdf)) return;
        console.log("autorizacion_bodega_pdf >>>>>>>> ",autorizacion_bodega_pdf);
        if (autorizacion_bodega_pdf.error==true) return;
        var response_html = autorizacion_bodega_pdf.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')
        return true;
    }

    async cargarPlanoProductos(productos){
        // console.log('productos **************************************************************', productos);
        // console.log('this.emp *************************', this.service.emp);
        // let response = await this.service.post('cargarPoductosPlano', {
        //     tipoProductoId: this.pedido.tipoProductoId,
        //     tipo: this.pedido.tipo,
        //     urgenciaId: this.pedido.tipoUrgencia.urgencia_id,
        //     observacion: this.pedido.observacion,
        //     esTemporal: this.pedido.esTemporal,
        //     empresaDestino: this.pedido.farmacia.empresa_id,
        //     centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
        //     bodegaDestino: this.pedido.bodega.bodega_id,
        //     productos
        // });
        // if(this._snackBar.valError(response)) return {close: false};
        // return response.payload;
    }
}
