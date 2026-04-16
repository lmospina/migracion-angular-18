import { Component, Inject, OnInit } from '@angular/core';
import { kardexService } from '../../../../services/kardex/kardex.service'
import { productosTorre } from '../productos-torre.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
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

    valueCodProducto: string = ''
    valueDescripcion: string = ''
    valueResponsable: string = ''
    valueTorre: string = ''
    valueCantidad: number = 0
    valueUbicacion: string
    valueNivel: string
    valueRack: string
    valuePicking: string
    valueEstiba: string
    valueValidacion: boolean = false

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
        this.valueTorre = this.data.torre
        this.valueUbicacion = this.extraerPrimerNumero(this.data.torre)
        this.valueNivel = this.extraerPrimerNumero(this.data.nivel)
        this.valueRack = this.extraerPrimerNumero(this.data.rack)
        this.valuePicking = this.extraerPrimerNumero(this.data.picking)
        this.valueEstiba = this.extraerPrimerNumero(this.data.estiba)
        this.valueCantidad = this.data.cantidad === null? 0 : this.data.cantidad
        this.valueValidacion = this.data.validar
        console.log('Datos recibidos en this.data:', this.data);
    }

    //---------------------------------Funciones---------------------------------//

    ngOnInit(): void {

    }

    verificarCantidad() {
        if (!this.valueCantidad && this.valueCantidad == 0) {
          this.valueCantidad = 0;
        }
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

        let obj = this.crearObjetoConPrefijos(
            this.valueUbicacion,
            this.valueNivel,
            this.valueRack,
            this.valuePicking,
            this.valueEstiba
        )

        let ubicacion = this.crearUbicacion(this.valueUbicacion,
            this.valueNivel,
            this.valueRack,
            this.valuePicking,
            this.valueEstiba
        )

        obj['torreActual'] = this.valueTorre
        obj['torre'] = ubicacion

        await this.actualizarProductosUbicaciones(obj)
    }

    extraerPrimerNumero(input: string | null): string | null {
        // Verificar si input es null o una cadena vacía antes de procesar
        if (input === null || input.trim() === '') {
            return null; // No hacer nada si es null o vacío
        }

        const match = input.match(/\d+/);
        return match ? match[0] : null;
    }

    crearObjetoConPrefijos(torre: string, nivel: string, rack: string, picking: string, estiba: string) {
        return {
            ubicacion: torre ? `T${torre}` : null, // Añade 'T' solo si torre no es null
            nivel: nivel ? `N${nivel}` : null,     // Añade 'N' solo si nivel no es null
            rack: rack ? `R${rack}` : null,        // Añade 'R' solo si rack no es null
            picking: picking ? `P${picking}` : null, // Añade 'P' solo si picking no es null
            estiba: estiba ? `E${estiba}` : null, // Añade 'E' solo si estibia no es null
            codigoProducto: this.valueCodProducto?.toUpperCase(),
            descripcion: this.valueDescripcion?.toUpperCase(),
            duenoTorre: this.valueResponsable?.toUpperCase(),
            id_param_torreproducto: this.data.id_param_torreproducto,
            cantidad: this.valueCantidad,
            verificar: this.valueValidacion
        };
    }

    crearUbicacion(torre: string | null, nivel: string | null, rack: string | null, picking: string | null, estibia: string | null): string {
        let ubicacion = `T${torre}`; // Torre siempre está presente
        if (nivel) {
            ubicacion += `-N${nivel}`;
        }
        if (rack) {
            ubicacion += `-R${rack}`;
        }
        if (picking) {
            ubicacion += `-P${picking}`;
        }
        if (estibia) {
            ubicacion += `-E${estibia}`;
        }

        return ubicacion;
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
