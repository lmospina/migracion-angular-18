import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';





@Component({
  selector: 'app-i002',
  templateUrl: './i002.component.html',
  styleUrls: ['./i002.component.scss']
})
export class I002Component implements OnInit {

    data = null;
    config  = {ctrl: this}

    
    listaProveedores = []
    valueListaProveedores: any
    tiposBusqueda = [
        { viewValue: 'Normal', value: '1', placeholder: 'Normal' },
        { viewValue: 'Legalizacion Clientes', value: '2', placeholder: 'Legalizacion Clientes' },
        { viewValue: 'Legalizacion Farmacia', value: '3', placeholder: 'Legalizacion Farmacia' }
    ]
    valueTipoIngreso: any
    tipoPedido: boolean = true;
    observacion: string
    listaClientes: any[] = [];
    valueCliente: any

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    
    
    ) { this.data = this.router.getCurrentNavigation().extras.state; }

    async ngOnInit(): Promise<void>  {
        console.log(">>>>>>>>>>> --------------------------", this.data);

        this.valueTipoIngreso = '1'
        
    }

    async listarProveedores(terminoBusqueda){
        const response = await this.service.get('listarProveedores', {terminoBusqueda});
        if(this._snackBar.valError(response)) return;
        return this.listaProveedores = response.payload;
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }

    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        response.payload.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);

        });
        console.log("obtenerClientes --------------------- ", data);
        this.listaClientes = data
        return data;
    }
}