import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import Ramdom from '../../../helpers_g/random';
import { formatDate } from '@angular/common';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { environment } from '../../../../environments/environment';
import Tabla from 'src/app/helpers_g/tabla';



import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';
import { ColumnMode } from '@swimlane/ngx-datatable';
import Texto from '../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { FormActaTecnicaRecepcionProductosComponent } from './form-acta-tecnica-recepcion-productos/form-acta-tecnica-recepcion-productos.component';


@Component({
  selector: 'app-listar-actas',
  templateUrl: './listar-actas.component.html',
  styleUrls: ['./listar-actas.component.scss']
})
export class ListarActasComponent implements OnInit {

    proveedores: any[] = [];
    numeroOrden = "";
    detalleOrden : any = [];
    listadoOrdenes : any = [];
    proveedorSeleccionado = "";
    metodoProvedor = {get: "ListarActasService.obtenerProveedores", list: "ListarActasService.listarproveedores"};
    _width = "100%";
    colums: any = { ...this.tabla.columnas };
    config  = {ctrl: this};

    /* ********************* INICIA CODIGO TABLA ********************* */
    @Input() opened_:boolean;
    /*@Input()*/ rows:any[] = [];
    /*@Input()*/ scrollH:boolean = false;
    //@Input() ColumnWidth:object;
    //@Input() ColumnName:object;
    ColumnWidth = { /*orden:80*/ };
    ColumnName = {};
    ordenDetalle = "";
    proveedorDetalle = "";
    detalleOrdenObj = { columns : [], allColumns : [] };
    ordenesObj = { columns : [], allColumns : [] };
    ColumnMode = ColumnMode;
    administrarColumnasOrdenes = { width_tabla : "100%", display_menu : "none" };
    administrarColumnasDetalleOrden = { width_tabla : "100%", display_menu : "none" };

    constructor(private comunicacionesService:ComunicacionesService, private WslistarActasService:ListarActasService, public dialog: MatDialog, private texto: Texto, private ramdom: Ramdom, private _snackBar: SnackBarService, public tabla: Tabla,) { }



    async ngOnInit(): Promise<void> {
        // this.obtenerProveedores(null);
        await this.listarOrdenes(null);
        // await this.obtenerDetalleOrden("228636");
        this.subscribeOpenedMenu();
        this.inicializarTabla();
        this.inicializarTablaDetalle();
        this.resizeTable(400);
    }

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
        this.opened_ = opened_;
        console.log("cambió opened");
        this.resizeTable(600);
        })
    }

    async obtenerProveedores(prove){
        var obj = {
            proveedor: (prove != null || prove != '' )? prove: null
        }
        const listaproveedores = await this.WslistarActasService.get('listarProveedores' ,obj);
        this.proveedores = this.listarProveedores(listaproveedores);
        let data= this.proveedores;
        console.log("data>>>>>>>>>> ", this.proveedores);
        return  data;
    }

    obtenerProveedor($event){
        //event trae todo el objeto seleccionado, no solo el id
        this.proveedorSeleccionado = $event.id;
        this.listarOrdenes(null);
    }

    async listarOrdenes(campos){


        console.log("campos >",campos );

        var campoFiltro = (campos != null) ? ((campos.which === 13) ? campos.target.value:null) :null;
        var campoFiltro = (campos != null) ? ((campos.which === 0) ? campos.value : campoFiltro) :campoFiltro;
        campoFiltro = (campoFiltro == '' || campoFiltro == null)? null : campoFiltro;
        var obj ={
            codigoProveedor: '',
            termino: null
        };
        if (campoFiltro != null) {
            obj.termino =  campoFiltro;
        }
        if (this.proveedorSeleccionado != null && this.proveedorSeleccionado != '') {
            obj.codigoProveedor = this.proveedorSeleccionado;
        }

        const listaActas =  await this.WslistarActasService.get('listarActasTecnicas', obj);
        if (this._snackBar.valError(listaActas)) return;
        this.listadoOrdenes = listaActas.payload;

    }

    async obtenerDetalleOrden(data){
        this.ordenDetalle = data.numero_orden;
        this.proveedorDetalle = data.nombre_tercero;

        var obj = {
            ordenPedido:  this.ordenDetalle
        };
        const orden_detalle = await this.WslistarActasService.get('listarDetalleOrden', obj);
        if (this._snackBar.valError(orden_detalle)) return;
        this.detalleOrden = orden_detalle.payload;
        console.log('listarDetalleOrden :::::::::::::::::::', this.detalleOrden);
        let prodObj = {};
        // {
        //     "empresa_id_pedido": "03",
        //     "centro_utilidad_pedido": "1 ",
        //     "bodega_pedido": "06",
        //     "orden_pedido_id": 227847,
        //     "codigo_producto": "21T001643169",
        //     "descripcion": "SENSOR FREESTYLE LIBRE DE AGUJA ABBOT REF: 72216-01 -  () - 1- UNIDAD- ABBOTT",
        //     "numero_unidades": "20.0",
        //     "valor": 163643,
        //     "porc_iva": "19.000",
        //     "fecha_vencimiento_temp": null,
        //     "lote_temp": null,
        //     "item_id": 794500,
        //     "estado_acta": "1",
        //     "acta_tecnica_id": 26730
        // }
        this.detalleOrden.forEach(item => {
            if(item.codigo_producto in prodObj)
                prodObj[item.codigo_producto] += parseInt(item.cantidad || 0);
            else
                prodObj[item.codigo_producto] = parseInt(item.cantidad || 0);
        });
        this.detalleOrden.forEach(item => {
            item.unidades_restantes = parseInt(item.numero_unidades) - prodObj[item.codigo_producto];
        });
        console.log('prodObj ::::::::::::::::', prodObj);





        this.inicializarTablaDetalle();
    }

    verFormularioActaTecnica(codigo_producto){

        const dialogRef = this.dialog.open(FormActaTecnicaRecepcionProductosComponent, {
            //width: '250px',
            disableClose: true,
            data: {name: "ejemplo nombre", lastName: "ejemplo", ordenDetalle: this.ordenDetalle, codigo_producto: codigo_producto}
        });

        dialogRef.afterClosed().subscribe(result => {
            console.log('The dialog was closed');
            this.obtenerDetalleOrden({'numero_orden':this.ordenDetalle, 'nombre_tercero': this.proveedorDetalle})
            // this.generarPdf(codigo_producto)
        });
    }

    habilitar_botton_producto_Acta(valor){
        if (valor.estado_acta == '0') {
            return true;
        } else {
            return false;
        }
    }

    habilitar_botton_PDF_producto_Acta(valor){
        if (valor.estado_acta != '0') {
        return true;
        } else {
        return false;
        }
    }

    async generarPdf(codigo, actaTecnicaId){

        var obj = {
            ordenPedido: this.ordenDetalle,
            codigoProducto: codigo,
            actaTecnicaId
        };

        const detalleProductoActaTecnica = await this.WslistarActasService.get('getProductoActaTecnica', obj);
        var imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio0.png');
        const nombrePDf = this.ramdom.string(10)+"_"+formatDate(new Date(), 'dd-MM-yyyy', 'en');

        var detalleActaProduto = detalleProductoActaTecnica.payload[0];
        detalleActaProduto['concepto_calidad'] =  detalleActaProduto['sw_concepto_calidad'] + '';
        detalleActaProduto['sw_concepto_calidad'] = detalleActaProduto['sw_concepto_calidad'] == 1? 'APROBADO': detalleActaProduto['sw_concepto_calidad'] == 2 ? 'RECHAZADO' : detalleActaProduto['sw_concepto_calidad'] == 3 ? 'RETENIDO EN CUARENTENA' : 'N/A';
        detalleActaProduto['relacion_defectos2'] = detalleActaProduto['relacion_defectos2'] == 1? 'CRITICO': detalleActaProduto['relacion_defectos2'] == 2 ? 'MAYOR' : detalleActaProduto['relacion_defectos2'] == 3 ? 'MENOR' : 'N/A';
        detalleActaProduto['c_nc_lote'] = detalleActaProduto['c_nc_lote'] == 1? 'Si': 'NO';
        detalleActaProduto['c_nc_vencimiento'] = detalleActaProduto['c_nc_vencimiento'] == 1? 'Si': 'NO';
        detalleActaProduto['uno'] = detalleActaProduto['uno'] == 1? 'C': 'NC';
        detalleActaProduto['dos'] = detalleActaProduto['dos'] == 1? 'C': 'NC';
        detalleActaProduto['tres'] = detalleActaProduto['tres'] == 1? 'C': 'NC';
        detalleActaProduto['cuatro'] = detalleActaProduto['cuatro'] == 1? 'C': 'NC';

        const datos = {
        style: "N/A",
        detalleProductoActaTecnica: detalleActaProduto,
        fecha_actual: formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en'),
        usuario_imprime: JSON.parse(localStorage.getItem("usuario") || '{}').rol.nombre.toString(),
        serverUrl: environment.baseUrlApi,
        imagen: imgUnidadNegocio
        }

        const options = {
            name: nombrePDf,
            html: "./src/app/component_modules/ordenescompra/listar-actas/reportes/acta_tecnica_detalle.html",
            makeHtml: true,
            data: {info: datos},
            helpers: '',
            margin: "100px",
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
                }
            }
        }


        const generarPdf =  await this.WslistarActasService.post('generarPdf' ,options);
        let tipo = '_blank';
        console.log("generarPdf >> ", generarPdf);
        if (generarPdf.error) {
        if(this._snackBar.valError(generarPdf)) return;
        }else {
        console.log("generarPdf >> ", generarPdf);

        let namePdf = '../../../../assets/documents_generated/generals/'+generarPdf.payload.namePdf
        window.open(namePdf, tipo)
        }

    }

    getBase64ImageFromURL(url) {
        return new Promise((resolve, reject) => {
        let img = new Image();
        img.setAttribute("crossOrigin", "anonymous");
        img.onload = () => {
            let canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            let ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            let dataURL = canvas.toDataURL("image/png");
            resolve(dataURL);
        };
        img.onerror = error => {
            reject(error);
        };
        img.src = url;
        });
    }

    inicializarTabla(){
        // objColumns.columns = this.obtenercolumns(data);
        // objColumns.allColumns = this.obtenercolumns(data);

        let columns: any = [
        { name: 'orden', prop: 'numero_orden', width: 5 },
        { name: 'f. ingreso', prop: 'fecha_registro', width: 100 },
        { name: 'proveedor', prop: 'nombre_tercero', width: 150 },
        { name: 'nit', prop: 'tercero_id', width: 20 },
        { name: 'observacion', prop: 'observaciones', width: 200 },
        { name: 'detalle', prop: 'dft_action', width: 10 },
        ];
        this.colums.columns = columns;


    }

    inicializarTablaDetalle(){

        let columnsMedicamentosTemporales: any = [
        { name: 'codigo', prop: 'codigo_producto', width: 70 },
        { name: 'descripcion', prop: 'descripcion', width: 800 },
        { name: 'cantidad', prop: 'numero_unidades', width: 5 },
        { name: 'acta T', prop: 'estado_acta', width: 5 },
        { name: 'PDF', prop: 'estado_acta', width: 5 },
        ];

        this.colums.columnsDetll = columnsMedicamentosTemporales;
    }

    toggle(col, columnsObj) {
        const isChecked = this.isChecked(col, columnsObj.columns);
        if (isChecked) {
        columnsObj.columns = columnsObj.columns.filter(c => {
            return c.name !== col.name;
        });
        } else {
        columnsObj.columns = [...columnsObj.columns, col];
        }
    }

    isChecked(col, columns) {
        return (
        columns.find(c => {
            return c.name === col.name;
        }) !== undefined
        );
    }

    resizeTable(time:number){
        setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
    }

    administrarVisibilidad(administrarColumnas){
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%")?"calc(100% - 200px)":"100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none")?"block":"none";
        this.resizeTable(100);
    }

    listarProveedores(obj: any){
        this.proveedores = [
            { descripcion:"Seleccionar...", id:null },
        ];
        if (obj.error)
            return this.proveedores;
        else{
            for(var data of obj.payload){
                this.proveedores.push({
                    descripcion: data.nombre_proveedor,
                    id: data.codigo_proveedor_id
                });
            }
            return this.proveedores;
        }
    }

    // ngOnChanges(changes: SimpleChanges) {
    //   this.inicializarTabla(this.ordenesObj, this.listadoOrdenes);
    //   this.inicializarTabla(this.detalleOrdenObj, this.detalleOrden);
    //   this.resizeTable(600);
    // }

    /* ********************* FINALIZA CODIGO TABLA ********************* */

}
