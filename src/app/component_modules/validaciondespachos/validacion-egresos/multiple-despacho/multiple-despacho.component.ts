import { Component, Inject, OnInit } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../../helpers_g/form';
import Tabla from '../../../../helpers_g/tabla';
import Ramdom from '../../../../helpers_g/random';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { AprobacionDespachoComponent } from '../validacion-egresos.component';

@Component({
    selector: 'app-multiple-despacho',
    templateUrl: './multiple-despacho.component.html',
    styleUrls: ['../validacion-egresos.component.scss']
  })
  export class DepachoMultiple implements OnInit {
  
    //--------------------------Variables y Constructor--------------------------//
  
    config  = {ctrl: this}
    listaClientes: any = []
    valueClientes: any
    listaFarmacias: any = []
    valueFarmacias: any
    selectTipo: boolean = false
    title: any = {cl: 'CLIENTES', fr: 'FARMACIAS'}

    page = {limit: (this.tabla.limit - 15), count: (this.tabla.limit - 15)*2, offset: 0, pageSize: (this.tabla.limit - 15), number: 1}
    paginaActual: number = 1
    columnas:any = {...this.tabla.columnas}
    opened_:  boolean
    loading: boolean = false
  
    constructor(public dialogRefG: MatDialogRef<AprobacionDespachoComponent>,
      @Inject(MAT_DIALOG_DATA) public data: any,
      private comunicacionesService:ComunicacionesService,
      private vdService:validacionDespachosService,
      private _snackBar: SnackBarService,
      public form: Form,
      public tabla: Tabla,
      public dialog: NgDialogAnimationService,
    ) { }  
  
    //---------------------------------Funciones---------------------------------//
  
    ngOnInit(): void {
    //   this.subscribeOpenedMenu()
    //   this.inicializarTabla();
      this.tabla.resizeTable(600);
    }

    async asignar(campo:string, $event){    
      this[campo] = $event
      if (campo == 'selectTipo') {
        if ($event.checked) {
          this[campo] = $event.checked
          // await this.listarEmpresas(this.nombreEmpresa)
          // this.valueEmpresas = this.listaEmpresas[0]
        }else{
          this[campo] = $event.checked
          // this.valueEmpresas = undefined
          // this.valueDocumentos = undefined
        }
      }
    }

    // async asignar(campo:string, $event){    
    //   this[campo] = $event
    //   if (campo == 'selectSalida') {
    //     if ($event.checked) {
    //       this[campo] = $event.checked
    //       // await this.listarEmpresas(this.nombreEmpresa)
    //       // this.valueEmpresas = this.listaEmpresas[0]
    //     }else{
    //       this[campo] = $event.checked
    //       // this.valueEmpresas = undefined
    //       // this.valueDocumentos = undefined
    //     }
    //   }
    //   // else if(campo == 'valuePrefijoM'){
    //   //   this[campo] = $event.toUpperCase();
    //   // }
    // }


    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//

    async listarClientesCiudad(terminoBusqueda){
        let obj = {
          ciudadId: '001',
          paisId: 'CO',
          departamento_id: '76',
          estado: '1',
          terminoBusqueda: terminoBusqueda
        }
        let result = await this.vdService.get('listarClientesCiudad', obj)
        if(this._snackBar.valError(result)) return []
        return this.listaClientes = result.payload  
    }

    async listarCentrosUtilidadbodega(terminoBusqueda){
        // let obj = {
        //   // estado: '3',
        //   termino_busqueda: terminoBusqueda
        // }
        let result = await this.vdService.get('listarCentrosUtilidadbodega', {terminoBusqueda: terminoBusqueda})
        if(this._snackBar.valError(result)) return []
        return this.listaFarmacias = result.payload  
    }


}