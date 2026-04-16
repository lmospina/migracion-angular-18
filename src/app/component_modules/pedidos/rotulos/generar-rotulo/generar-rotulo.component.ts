import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { RotulosService } from '../../../../services/pedidos/rotulos/rotulos.service';

@Component({
  selector: 'app-generar-rotulo',
  templateUrl: './generar-rotulo.component.html',
  styleUrls: ['./generar-rotulo.component.scss']
})
export class GenerarRotuloComponent implements OnInit {

    tiposEmbalaje:Array<any> = [
        { text: "Caja", placeholder: "cajas", id: 1},
        { text: "Nevera", placeholder: "neveras", id: 2},
        { text: "Bolsa", placeholder: "bolsas", id: 3},
        { text: "Paquete", placeholder: "paquetes", id: 4},
    ];
    tipoEmbalaje:any = this.tiposEmbalaje[0];

    constructor(
        public dialogRef: MatDialogRef<GenerarRotuloComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private srvc: RotulosService,
        private _snackBar: SnackBarService,
        public dialog: NgDialogAnimationService,
    ) { }

    ngOnInit(): void {
    }

    async generarRotuloCaja(){
        let inicial  = 1
        if(!this.data.numero)
            this._snackBar.open('El numero de cajas es requerido','w');
        else if(!this.tipoEmbalaje?.text)
            this._snackBar.open('El tipo de embalaje es necesario','w');
        else if(this.tipoEmbalaje?.id == 2 && (!this.data.temperatura && this.data.temperatura != '0'))
            this._snackBar.open('Llene los campos requeridos: temperatura','w');
        else if(this.data?.observacion?.length > 120)
            this._snackBar.open('La obsersavacion supera el numero maximo de caracteres (120)','w');
        else if(this.data.numero > 1000)
            this._snackBar.open('El maximo de rotulos es 1000','w');
        else {
            console.log('tmp :::::::::::::::::::::::::::::::::::::::::::::::::::', this.data);
            this.srvc.comunicacionesService.showLoader();
            let response = await this.srvc.post('generarRotuloCaja', {...this.data, embalaje: this.tipoEmbalaje.text});
            this.srvc.comunicacionesService.hideLoader();
            if(this._snackBar.valError(response) || !response.payload) return [];
            let namePdf = '../../../../assets/documents_generated/generals/'+response.payload.namePdf
            window.open(namePdf, '_blank');
            this.dialogRef.close(true);
        }

    }

}
