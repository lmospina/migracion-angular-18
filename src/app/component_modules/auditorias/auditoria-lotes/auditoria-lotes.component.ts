import { Component, OnInit, Inject } from '@angular/core';
import { AutorizacionesComprasService } from '../../../services/ordenescompra/autorizaciones/autorizacionesCompras.service';
import { AuditoriaService } from '../../../services/auditorias/auditorias.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { global } from '../../../helpers_g/global';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { Router } from "@angular/router";
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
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

    constructor(    
        private AutorizacionesComprasService:AutorizacionesComprasService, 
        private comunicacionesService:ComunicacionesService,
        public _dialog: NgDialogAnimationService,
        private texto: Texto,
        public tabla: Tabla,
        public form: Form,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> { 

    }

    productosLotes(event){
        if (this.form.enterOrNoButton(event.which)) {
            // await this.listarProductosLotes();
            this.inicializarTabla();
            this.tabla.resizeTable(600);
        }
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }


    //-----------------------------------Tabla-----------------------------------//

    inicializarTabla() {
        let width = 150;
        let columns:any = [
            {name: '# Orden', prop: 'orden_pedido_id', width: 10},
            {name: 'F. Ingreso', prop: 'fecha_ingreso', width: 40},
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 50},
            {name: 'Producto', prop: 'producto', width: 200},
            {name: 'Lote', prop: 'lote', width: 10},
            {name: 'F. Vencimiento', prop: 'fecha_vencimiento', width: 40},
            {name: 'Cantidad', prop: 'cantidad', width: 20},
            {name: 'Valor Compra', prop: 'valor_unitario_compra', width: 20},
            {name: 'Valor Factura', prop: 'valor_unitario_factura', width: 20},
            {name: 'Total', prop: 'total_costo', width: 30},
            {name: 'Localización', prop: 'local_prod', width: 20},
            {name: 'Usuario', prop: 'usuario_ingreso', width: 50},
            {name: 'Justificación', prop: 'justificacion_ingreso', width: 90},
            {name: 'Opciones', prop:'opcion', width: 10},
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
            tipoBusqueda: this.tiposBusqueda,
            terminoBusqueda: this.filtroBusqueda
        }

        let result = await this.AutorizacionesComprasService
    }

}