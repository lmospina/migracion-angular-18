import { Component, OnInit, Inject, ViewChild  } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { TabChangeService } from 'src/app/helpers_g/tabsChange';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
// import { listaBuscarProductos } from './lista-buscar-productos/lista-buscar-productos.component'


@Component({
  selector: 'app-i002',
  templateUrl: './i002.component.html',
  styleUrls: ['./i002.component.scss']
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
    valueFarmacia: any = null
    bodegasFarmacia:any

    listaProductos: any[] = []
    valueProductos: any = null
    validaButtons: boolean = true


    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private tabChangeService: TabChangeService,
        private comunicacionesService:ComunicacionesService,
    
    ) { this.data = this.router.getCurrentNavigation().extras.state; }


    // -------------------------- Funcionalidades -------------------------- \\

    async ngOnInit(): Promise<void>  {
        Object.assign(this.data, { valueListaProveedores: this.valueListaProveedores });
        Object.assign(this.data, { valueOrdenesCompra: this.valueOrdenesCompra });
        Object.assign(this.data, { valueTipoIngreso: this.valueTipoIngreso });
        Object.assign(this.data, { observacion: this.observacion });
        // this.valueTipoIngreso = '1'
        this.tabs.push({ index: 0, title: 'Productos Ingresados', tabKey: 'step1'});
        this.tabs.push({ index: 1, title: 'Pendientes X Autorizar', tabKey: 'step2' });
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
        this.bodegasFarmacia = JSON.parse(localStorage.getItem("bodegasFarmacias"));
        this.bodegasFarmacia.forEach(item => {
            item.descripcion = item.empresa + ' ' + item.descripcion
        });
        
        this.listaProductos.push(
            {   
                codigo_producto: '219A001430004',
                descripcion: 'AGUA ESTERIL REF:ARB0303 500ml SOLUCION INYECTABLE | CAJA X 40. BAXTER',
                lote: '123',
                fecha_vencimiento: '12/31/2040',
                Cantidad: '10',
                iva: '10',
                valor: '14,650',
            }
        )
        // this.validaButtons = true
        console.log("bodegasFarmacia -------------------------- ", this.listaProductos);
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
        this.data[campo] = $event
        if (campo == 'valueListaProveedores') {
            await this.listarOrdenCompraProveedor('')
        }else if(campo == 'valueOrdenesCompra'){
            this.observacion = this.valueOrdenesCompra?.observacion
            this.data.observacion = this.observacion
            await this.listarGetDocTemporal(this.valueOrdenesCompra.descripcion)            
            if (this.productosIngresadosTab) {
                this.productosIngresadosTab.listarDetalleOrdenCompra();
                this.productosXAutorizarTab.listarProductosPorAutorizar();
            }
        }
        // else if (campo == 'valueCliente') {
        //     if (condition) {
                
        //     }
        //     this.obtenerClientes()
        // }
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

    atras(){
        this.router.navigate(['/documentosbodegas/#/DocumentosBodegas']);
    }

    

    // -------------------------- Tabla -------------------------- \\

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 60},
            {name: 'Descripcion', prop: 'descripcion', width: 200},
            {name: 'Lote', prop: 'lote', width: 80},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Cantidad', prop: 'Cantidad', width: 80},
            {name: 'Valor IVA', prop: 'iva', width: 80},
            {name: '% Gravament', prop: 'iva', width: 80},
            {name: 'Valor Total', prop: 'valor', width: 80},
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

    async listarProveedores(terminoBusqueda){
        const response = await this.service.get('listarProveedores', {terminoBusqueda});
        if(this._snackBar.valError(response)) return;
        return this.listaProveedores = response.payload;
    }

    async listarGetDocTemporal(ordenPedidoId){     
        const response = await this.service.get('listarGetDocTemporal', {ordenPedidoId});
        if(this._snackBar.valError(response)) return;
        this.listaGetDocTempotal = response.payload[0];
        Object.assign(this.data, { listaGetDocTempotal: this.listaGetDocTempotal });
        if (response.payload.length > 0) {
            this.valueTipoIngreso = this.listaGetDocTempotal.tipo_ingreso;
            this.tipoPedido = this.listaGetDocTempotal.multiple
            if (this.valueTipoIngreso == 2) {
                this.obtenerClientes(this.listaGetDocTempotal.cot_tercero_id)
            }else if (this.valueTipoIngreso == 3) {
                this.valueFarmacia = this.bodegasFarmacia.filter(objeto => objeto.frm === this.listaGetDocTempotal.ped_farmacia)[0];                
            }
        }else{
            this.valueTipoIngreso = 1
            this.tipoPedido = false
        }
    }

    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});               
        if(this._snackBar.valError(response)) return [];
        response.payload.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);
        });
        this.listaClientes = data
        if (this.listaClientes.length === 1) {
            this.valueCliente = this.listaClientes[0]
        } 
        return data;
    }

    async listarOrdenCompraProveedor(terminoBusqueda){
        let obj = {
            prefijo: this.data.prefijo,
            codigo_proveedor_id: this.valueListaProveedores.id,
            bloquearEstados: true,
            termino_busqueda: terminoBusqueda
        }        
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
                    this.productosIngresadosTab.ngOnInit();
                    this.productosXAutorizarTab.ngOnInit();
                    this.listarGetDocTemporal(this.valueOrdenesCompra.descripcion)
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

        console.log("newDocTemp ------------------- ",obj);

        const response = await this.service.post('newDocTemp', obj);
        if(this._snackBar.valError(response)) return [];
        if (!response.error) {
            this._snackBar.open('Se creo el temporal correctamente', 's')
            this.productosIngresadosTab.ngOnInit();
            this.productosXAutorizarTab.ngOnInit();
            this.listarGetDocTemporal(this.valueOrdenesCompra.descripcion)
        }
        
    }

    async crearDocumento(){
        // let obj = {
        //     codigo_producto: 'codigo_producto:'
        // }
        // this.listaProductos.push(
        //     {   
        //         codigo_producto: '219A001430004',
        //         descripcion: 'AGUA ESTERIL REF:ARB0303 500ml SOLUCION INYECTABLE | CAJA X 40. BAXTER',
        //         lote: '123',
        //         fecha_vencimiento: '12/31/2040',
        //         Cantidad: '10',
        //         iva: '10',
        //         valor: '14,650',
        //     }
        // )

        // this.validaButtons = true

        this.inicializarTabla()
        this.tabla.resizeTable(200);
            
        this._snackBar.open("se crear documento", 's')

        console.log("esto es lo que se envia ------------- ", this.listaProductos[0]);
        
    }
      
}