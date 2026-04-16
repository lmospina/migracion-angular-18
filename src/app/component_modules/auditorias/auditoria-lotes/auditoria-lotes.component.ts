import { Component, OnInit, Inject } from '@angular/core';
import { AuditoriaService } from '../../../services/auditorias/auditorias.service';
import { kardexService } from '../../../services/kardex/kardex.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';


@Component({
  selector: 'app-auditoria-lotes',
  templateUrl: './auditoria-lotes.component.html',
  styleUrls: ['./auditoria-lotes.component.scss']
})
export class AuditoriaLotesComponent implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    opened_:  boolean
    tiposBusqueda:Array<any> = [
        { text: "Descripcion", value: 0, placeholder: "Descripcion" },
        { text: "Molecula", value: 1, placeholder: "Molecula" },
        { text: "Codigo", value: 2, placeholder: "Codigo" }
    ]
    filtroBusqueda:string = ''
    filtro:any = this.tiposBusqueda[0]
    columnas:any = {...this.tabla.columnas}
    fechaInicial:string
    fechaFinal:string
    listadoAuditoriaLotes : any[] = [];
    loading: boolean = false
    tiposProducto: Array<any> = [
        {name: 'Todos',class: '_bg_primary', id: ''},
        {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
        {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
        {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
        {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
    ];
    paginaActual: number = 1;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}

    constructor(
        private AuditoriaService:AuditoriaService,
        private kardexService:kardexService,
        private comunicacionesService:ComunicacionesService,
        public _dialog: NgDialogAnimationService,
        private texto: Texto,
        public tabla: Tabla,
        public form: Form,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }

    async productosLotes(event){
        if (this.form.enterOrNoButton(event.which)) {
            await this.listarProductosLotes();
            this.inicializarTabla();
            this.tabla.resizeTable(600);
        }
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    obtenerTipoProducto(id){
        return this.tiposProducto.find((item) => item.id == id);
    }

    verLogs(row){
        let obj = {
            row: row,
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal
        }

        const dialogRef = this._dialog.open(auditoriaLotesLogs,{
            data: obj,
            maxWidth: '90vw',
            width: '100%',
            animation: { to: 'top' },
            disableClose: true,
        })

        dialogRef.afterClosed().subscribe(async result => {
            this.listarProductosLotes()
        })

    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.paginaActual > event.offset + 1) {
            this.page.count -= this.page.limit
        }else{
            this.page.count += this.page.limit
        }
        this.paginaActual = event.offset + 1;
        await this.listarProductosLotes();
    }


    //-----------------------------------Tabla-----------------------------------//

    inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 15},
            {name: 'Nombre', prop: 'nombre_producto', width: 500},
            {name: 'Stock', prop: 'existencia', width: 15},
            {name: 'Costo', prop: 'precio_venta', width: 15},
            {name: 'Iva', prop: 'porc_iva', width: 15},
            {name: 'Opcion', width: 15},
        ];
        this.columnas.cols = columns;
    }

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }


    //---------------------------------Servicios---------------------------------//

    async listarProductosLotes(){
        let obj = {
            tipoBusqueda: this.filtro.value,
            terminoBusqueda: this.filtroBusqueda,
            page: this.paginaActual,
            pageSize: this.page.limit
        }
        this.loading = true;
        let result = await this.kardexService.get('listarProductos', obj)
        this.listadoAuditoriaLotes = result.payload
        this.loading = false;
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

}

@Component({
    selector: 'app-auditoria-lotes-logs',
    templateUrl: './auditoria-lotes-logs.component.html',
    styleUrls: ['./auditoria-lotes.component.scss']
})


export class auditoriaLotesLogs implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    listarLogsLotes: any
    columnas:any = {...this.tabla.columnas}
    loading: boolean = false
    paginaActual: number = 1;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}

    constructor(public dialogRef: MatDialogRef<AuditoriaLotesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: MatDialog,
        public _dialog: NgDialogAnimationService,
        private kardexService:kardexService,
        private comunicacionesService:ComunicacionesService,
        public tabla: Tabla,
        public form: Form,
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("auditoriaLotesLogs ---------------------- ", this.data);
        await this.consultarLogsLotes()
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.paginaActual > event.offset + 1) {
            this.page.count -= this.page.limit
        }else{
            this.page.count += this.page.limit
        }
        this.paginaActual = event.offset + 1;
        await this.consultarLogsLotes();
    }

    //-----------------------------------Tabla-----------------------------------//

    inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: 'LOTE', prop: 'lote', width: 15},
            {name: 'ACCION', prop: 'accion', width: 15},
            {name: 'FECHA', prop: 'fecha_registro', width: 15},
            {name: 'COD. PRODUCTO', prop: 'codigo_producto', width: 15},
            {name: 'CAN. SUMA', prop: 'cantidad_suma', width: 15},
            {name: 'CAN. RESTA', prop: 'cantidad_resta', width: 15},
            {name: 'ACTUAL', prop: 'cantidad_nueva', width: 15},
            {name: 'FECHA VENCIMIENTO', prop: 'fecha_vencimiento', width: 15},
            {name: 'USUARIO', prop: 'nombre', width: 15}
        ];
        this.columnas.cols = columns;
    }

    //---------------------------------Servicios---------------------------------//

    async consultarLogsLotes(){
        let obj = {
            codigoProducto: this.data.row.codigo_producto,
            fechaInicial: this.data.fechaInicial,
            fechaFinal: this.data.fechaFinal,
            page: this.paginaActual,
            pageSize: this.page.limit
        }
            this.loading = true;
        console.log("consultarLogsLotes ---------------------------------- ", obj);
        let result = await this.kardexService.get('consultarLogsLotes', obj)
        this.listarLogsLotes = result.payload
        this.page.count = this.listarLogsLotes.length + 1
        this.loading = false
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

}
