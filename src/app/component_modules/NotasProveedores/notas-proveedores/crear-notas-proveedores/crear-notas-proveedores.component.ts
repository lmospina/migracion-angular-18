import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { notasProveedoresService } from 'src/app/services/notasProveedores/notasProveedores.service'
import { NotasProveedoresComponent } from '../notas-proveedores.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';

@Component({
  selector: 'app-crear-notas-proveedores',
  templateUrl: './crear-notas-proveedores.component.html',
  styleUrls: ['../notas-proveedores.component.scss']
})
export class CrearNotasProveedoresComponent implements OnInit, AfterViewInit {

    //--------------------------Variables y Constructor--------------------------//



    constructor(
        public dialogRef: MatDialogRef<NotasProveedoresComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        public service: notasProveedoresService
    ) { }


    //---------------------------------Funciones---------------------------------//

    ngAfterViewInit(): void {

    }
    
    async ngOnInit(): Promise<void> {
        console.log("Entra en dialog ----------------------------------- ", this.data);        
        await this.crearNotaTemporal(this.data)
    }


    //-----------------------------------Tabla-----------------------------------//



    //---------------------------------Servicios---------------------------------//

    async crearNotaTemporal(obj){
        // this.service.comunicacionesService.showLoader()
        const response = await this.service.post('crearNotaTemporal', obj)
        // this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        return response
    }
}