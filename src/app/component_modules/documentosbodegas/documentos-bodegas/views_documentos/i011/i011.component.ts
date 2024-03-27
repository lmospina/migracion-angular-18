import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';
import { I011Service } from 'src/app/services/bodegas/I011/i011.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-i011',
  templateUrl: './i011.component.html',
  styleUrls: ['./i011.component.scss']
})
export class I011Component implements OnInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    config  = {ctrl: this}
    data: any
    doc_tmp_id: number = 0
    columnas:any = {...this.tabla.columnas}
    columnas2:any = {...this.tabla.columnas}
    loading: boolean = false

    listaBodegas: any = []
    valueBodegas: any
    listaEmpresas: any = []
    valueEmpresas: any
    listaDocumento: any = []
    valueDocumento: any
    listaNovedades: any = []
    valueNovedades: any
    valueObservacion: String
    ListaProductosDevueltos: any = []
    ListaProductosValidados: any = []
    opened_: boolean;

    constructor(
        private router: Router,
        public tabla: Tabla,
        public texto: Texto,
        private _snackBar: SnackBarService,
        private  service: I011Service,
        public dialog: MatDialog,
    ) {this.data = this.router.getCurrentNavigation().extras.state}


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("this.data in I008 >>> ", this.data);
        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != 0 && this.data.doc_tmp_id != undefined) ? this.data.doc_tmp_id : this.doc_tmp_id;
        await this.listarBodegas()
        await this.listarEmpresas()
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(300)

        if (this.doc_tmp_id > 0) {
            this.valueBodegas = this.listaBodegas.find(item => item.bodega === this.data.bodega)
            this.valueEmpresas = this.listaEmpresas.find(item => item.empresa_id === this.data.farmacia_id.trim())
            await this.listarDevoluciones()
            this.valueDocumento = this.listaDocumento.find(item => item.numero === this.data.numero_edb)
            this.valueObservacion = this.data.observacion? this.data.observacion : ''
            await this.consultarDetalleDevolucion()
            await this.consultarProductosValidados()
            this.listarNovedades()
            this.inicializarTabla()
            this.inicializarTabla2()
            this.tabla.resizeTable(300)
        }

    }

    asignar(campo:string, $event){
        this[campo] = $event;
        if (campo == 'valueEmpresas') {
            this.listarDevoluciones()
        }else if (campo == 'valueDocumento') {
            this.consultarDetalleDevolucion()
            this.listarNovedades()
            this.inicializarTabla()
            this.tabla.resizeTable(300)
        }else if (campo == 'valueBodegas') {
            this.valueEmpresas = undefined
            this.valueDocumento = undefined
        }
    }

    asignarTabla(campo:string, $event, index:number){
        if (campo = 'listaNovedades') {
            this[campo][index].novedad = $event;
        }
    }

    atras(){
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    esTemporal() {
        return (this.doc_tmp_id != null && this.doc_tmp_id != 0 && this.doc_tmp_id != undefined) ? true : false;
    }

    eliminarTmp(){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: 'Desea eliminar el documento?'},
        });
    
        dialogRef.afterClosed().subscribe(async result => {
            if(result == true){
                await this.eliminarGetDocTemporal()
                this.valueDocumento = undefined
                this.ListaProductosDevueltos = undefined
                this.ListaProductosValidados = undefined
                this.valueObservacion = undefined
                this.doc_tmp_id = 0
                this.inicializarTabla()
                this.inicializarTabla2()
                this.tabla.resizeTable(300)
            }
        })
    }

    actualizarProducto(row){
        console.log("actualizarProducto ------------------------ ", row);
        
    }

    adicionarProducto(row){
        console.log("adicionarProducto ------------------------ ", row);
        
    }

    habilitarAdicion(row){
        if (row.cantidad_ingresada == undefined || row.cantidad_ingresada == "" || parseInt(row.cantidad_ingresada) <= 0) {
            console.log("entra en cantidad_ingresada vacia o 0");
            return true
        }else if (row.novedad == undefined || row.novedad == "") {
            console.log("entra en novedad vacia o undefined");
            return true
        }else if (parseInt(row.cantidad_ingresada) > parseInt(row.cantidad)) {
            this._snackBar.open('la cantidad ingresada no puede superar la cantidad enviada', 'w')
            return true
        }else{
            return false
        }

    }


    //-----------------------------------Tabla-----------------------------------//

    subscribeOpenedMenu(){
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_
          this.tabla.resizeTable(600)
        })
    }

    inicializarTabla() {
        let width = 150;
        let columns:any = [
            { name: 'Torre', prop: 'torre', width: 1 },
            { name: 'Codigo', prop: 'codigo_producto', width: 1 },
            { name: 'Descripcion', prop: 'descripcion', width: 400 },
            { name: 'Cantidad', prop: 'cantidad', width: 1 },
            { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 1 },
            { name: 'Lote', prop: 'lote', width: 1 },
            { name: 'Cantidad Ingresar', prop: 'cantidad_ingresar', width: 1 },
            { name: 'Novedad', width: 1 },
            { name: 'Opcion', width: 1 },
        ];
        this.columnas.cols = columns
    }

    inicializarTabla2() {
        let width = 150;
        let columns:any = [
            { name: 'Torre', prop: 'torre', width: 1 },
            { name: 'Codigo', prop: 'codigo_producto', width: 1 },
            { name: 'Descripcion', prop: 'descripcion', width: 400 },
            { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 1 },
            { name: 'Lote', prop: 'lote', width: 1 },
            { name: 'Cantidad', prop: 'cantidad', width: 1 },
            { name: 'Novedad', prop: 'novedad', width: 1 },
            { name: 'Opcion', width: 1 },
        ];
        this.columnas2.cols = columns
    }


    //---------------------------------Servicios---------------------------------//

    async listarBodegas(){
        let result = await this.service.get('listarBodegas', {})
        if(this._snackBar.valError(result)) return []
        return this.listaBodegas = result.payload
    }

    async listarNovedades(){
        let result = await this.service.get('listarNovedades', {})
        if(this._snackBar.valError(result)) return []
        return this.listaNovedades = result.payload
    }

    async listarEmpresas(){
        let result = await this.service.get('listarEmpresas', {})
        if(this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.descripcion = element.razon_social
        });
        return this.listaEmpresas = result.payload
    }

    async listarDevoluciones(){
        this.service.comunicacionesService.showLoader()
        let obj = {
            bodega: this.valueBodegas.bodega,
            empresa: this.valueEmpresas.empresa_id
        }
        let result = await this.service.get('listarDevoluciones', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []    
        result.payload.forEach(element => {
            element.descripcion = element.prefijo+'-'+element.numero
        });    
        return this.listaDocumento = result.payload
    }

    async consultarDetalleDevolucion(){
        this.loading = true
        let obj = {
            numero_doc: this.valueDocumento.numero,
            prefijo: this.valueDocumento.prefijo,
            empresa_id: this.valueEmpresas.empresa_id
        }
        let result = await this.service.get('consultarDetalleDevolucion', obj)
        this.loading = false
        if(this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.cantidad_ingresada = 0
            element.novedad = undefined
        });  
        
        return this.ListaProductosDevueltos = result.payload
    }

    async consultarProductosValidados(){
        this.loading = true
        let obj = {
            numero_doc: this.doc_tmp_id,
        }
        let result = await this.service.get('consultarProductosValidados', obj)
        this.loading = false
        if(this._snackBar.valError(result)) return []
        return this.ListaProductosValidados = result.payload
    }

    async eliminarGetDocTemporal(){
        this.service.comunicacionesService.showLoader()
        let obj = {
            doc_tmp_id: this.doc_tmp_id,
            numero: this.valueDocumento.numero,
            prefijo: this.valueDocumento.prefijo,
            listado: this.ListaProductosValidados
        }
        let result = await this.service.post('eliminarGetDocTemporal', obj);
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`Se elimino el documento temporal exitosamente`);
    }

}