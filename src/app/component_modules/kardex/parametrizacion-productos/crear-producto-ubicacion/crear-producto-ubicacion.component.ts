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
  selector: 'app-crear-producto-ubicacion',
  templateUrl: './crear-producto-ubicacion.component.html',
  styleUrls: ['../productos-torre.component.scss']
})
export class crearProductoUbicacion implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    config = {ctrl: this}
    columnas:any = {...this.tabla.columnas}

    valueCodProducto: string = ''
    valueDescripcion: string = ''
    valueResponsable: string = ''
    valueCantidad: number = 0;
    valueUbicacion: string
    valueNivel: string
    valueRack: string
    valuePicking: string
    valueEstiba: string
    valueValidacion: boolean = false

    validaProducto: boolean = true

    // @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_: ElementRef;

    constructor(
        public dialogRef: MatDialogRef<productosTorre>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        public service: kardexService
    ) {}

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

    async validarExistenciaProducto(){
        let result = await this.validaProductos()
        console.log("result validaProductos ----------------------- ", Object.entries(result).length);
        if (Object.entries(result).length != 0) {
            this.validaProducto = false
            this.valueDescripcion = result.payload[0].descripcion
        }else if (Object.entries(result).length == 0){
            if (result.error) {
                this.validaProducto = true
            }else{
                this.validaProducto = true
            }
        }
    }

    async ingresarProducto(){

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

        obj['torre'] = obj.ubicacion
        obj['ubicacion'] = ubicacion

        // await this.insertarProductoUbicacion(obj)

        await this.insertarProductoUbicacion(obj)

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
            cantidad: this.valueCantidad,
            verificar: this.valueValidacion
        };
    }

    crearUbicacion(torre: string | null, nivel: string | null, rack: string | null, picking: string | null, estiba: string | null): string {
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
        if (estiba) {
            ubicacion += `-E${estiba}`;
        }

        return ubicacion;
    }

    //---------------------------------Servicios---------------------------------//

    async validaProductos(){
        this.service.comunicacionesService.showLoader()
        let result = await this.service.get('validaProductos', {codigoProducto: this.valueCodProducto})
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return {}
        return result
    }

    async insertarProductoUbicacion(obj){
        this.service.comunicacionesService.showLoader()
        let result = await this.service.post('insertarProductoUbicacion',obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return {}
        this._snackBar.open('Se creo el producto Correctamente')
        this.dialogRef.close()
        return result
    }

}
