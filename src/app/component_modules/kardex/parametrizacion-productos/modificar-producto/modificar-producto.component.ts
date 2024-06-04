import { Component, Inject, OnInit } from '@angular/core';
import { kardexService } from '../../../../services/kardex/kardex.service'
import { productosTorre } from '../productos-torre.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-modificar-producto-torre',
  templateUrl: './modificar-producto.component.html',
  styleUrls: ['../productos-torre.component.scss']
})
export class modificarProductoTorre implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    columnas:any = {...this.tabla.columnas}

    valueCodProducto: String = ''
    valueDescripcion: String = ''
    valueResponsable: String = ''
    valueCantidad: number = 0
    valueUbicacion: String
    valueNivel: String
    valueRack: String
    valuePicking: String
    valueEstiba: String
    valueValidacion: boolean = false

    // @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_: ElementRef;

    constructor(
        public dialogRef: MatDialogRef<productosTorre>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        public service: kardexService
    ) { 
        this.valueCodProducto = this.data.codigo_producto
        this.valueDescripcion = this.data.descripcion
        this.valueResponsable = this.data.dueno_torre
        this.valueUbicacion = this.data.torre
        this.valueNivel = this.data.nivel
        this.valueRack = this.data.rack
        this.valuePicking = this.data.picking
        this.valueCantidad = this.data.cantidad == null? 0 : this.data.cantidad
        this.valueValidacion = this.data.validar
    }
    
    //---------------------------------Funciones---------------------------------//
    
    ngOnInit(): void {

    }

    asignar(campo: string, $event: any) {
        this[campo] = $event;
        if (campo == 'valueValidacion') {
            this[campo] = $event.target.checked;
            if ($event.target.checked) {
                const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                    data: {title: 'Mensaje del Sistema', mensaje: 'Confirma que la Cantidad es la correcta ('+this.valueCantidad+')', _quitarBotones:false},
                });
            
                dialogRef.afterClosed().subscribe(async result => {
                    if (!result) {
                        this[campo] = false
                    }
                })
            }
        }
    }

    async actualizarProducto(){
        let obj = {
            codigoProducto: this.valueCodProducto?.toUpperCase(),
            descripcion: this.valueDescripcion?.toUpperCase(),
            duenoTorre: this.valueResponsable?.toUpperCase(),
            torre: this.valueUbicacion?.toUpperCase(),
            nivel: this.valueNivel?.toUpperCase(),
            rack: this.valueRack?.toUpperCase(),
            picking: this.valuePicking?.toUpperCase(),
            cantidad: this.valueCantidad,
            verificar: this.valueValidacion,
            estiba: this.valueEstiba?.toUpperCase(),
            id_param_torreproducto: this.data.id_param_torreproducto
        }
        await this.actualizarProductosUbicaciones(obj)
    }


    //-----------------------------------Tabla-----------------------------------//

    //---------------------------------Servicios---------------------------------//


    async actualizarProductosUbicaciones(obj){
        this.service.comunicacionesService.showLoader()
        let result = await this.service.post('actualizarProductosUbicaciones', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        this._snackBar.open('Se realizo la actualizacion correctamente del producto (' + this.valueCodProducto +')')
        this.dialogRef.close()
    }
}