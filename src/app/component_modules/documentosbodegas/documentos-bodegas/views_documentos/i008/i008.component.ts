import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import { I008Service } from 'src/app/services/bodegas/I008/i008.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-i008',
  templateUrl: './i008.component.html',
  styleUrls: ['./i008.component.scss']
})
export class I008Component implements OnInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    data: any
    doc_tmp_id: string 
    listaGetDocTempotal: any

    constructor(
        private router: Router,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private  service: I008Service,
        public dialog: MatDialog,
    ) {this.data = this.router.getCurrentNavigation().extras.state;}

    async ngOnInit(): Promise<void> {
        console.log("this.data in I008 >>> ", this.data);

        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    }
}