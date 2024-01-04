import { Component, OnInit } from '@angular/core';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from "@angular/router";
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { ModificarContratosComponent } from '../modificar-contrato/modificar-contrato.component';
//import HttpParams  from 'winston/lib/winston/transports';

interface Food {
  value: string;
  viewValue: string;
}

@Component({
  selector: 'app-parametrizacion-productos-clientes',
  templateUrl: './parametrizacion-productos-clientes.component.html',
  styleUrls: ['./parametrizacion-productos-clientes.component.scss']
})


export class ParametrizacionProductosClientesComponent implements OnInit {
  tiposBusqueda:Array<any> = [
    { text: "tercero_id", value: 0, placeholder: "Nit o CC" },
    { text: "descripcion", value: 1, placeholder: "Nombre tercero" }
  ];

  buscador: any = {};
  //tipoBusqueda:any = this.tiposBusqueda[0];
  filtroBusqueda:string = 'valle del lili';
  listadoContratos: any[] = [];

  ColumnName = {};

  columnas:any = this.tabla.columnas;

  constructor(private ParametrizacionProductosClientesService: ParametrizacionProductosClientesService,
    // @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private router: Router,
    public form: Form,
    private _snackBar: SnackBarService,
    public tabla: Tabla) { }

  ngOnInit(): void {
    console.log('Tabla.administrarColumnas.width_tabla ---------------------------------->', this.tabla.administrarColumnas.width_tabla);
    this.tabla.resizeTable(600);
    this.inicializarTabla();
    //this.buscarContrato({which : 13});
  }

  async buscarContrato(event: any) {
    if (this.form.enterOrNoButton(event.which)) {
      await this.listarContratos();
      this.inicializarTabla();
      this.tabla.resizeTable(600);
    }
  }

  async listarContratos(){
    let obj = {
      //tipoBusqueda: this.tipoBusqueda.value,
      terminoBusqueda: this.filtroBusqueda,
      empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
      bodegaId: JSON.parse(localStorage.getItem("data") || '{}').bodega_id
    };
    const listar = await this.ParametrizacionProductosClientesService.obtenerContrato(obj);
    if(this._snackBar.valError(listar)) return;
    this.listadoContratos = listar.payload;
    await this.inicializarTabla();
  }

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
  }
  modificarContratoClien (row){
   // let obj:any = {nombreTercero: row.nombre_tercero}
    const dialogRef = this.dialog.open(ModificarContratosComponent, {
            data: row,
            maxWidth: '70vw',
            maxHeight: '70vh',
            height: 'auto',
            width: '110%',
            panelClass:'icon-outside'
    });

    dialogRef.afterClosed().subscribe(result => {
        console.log('The dialog was closed');
      });
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Contrato', prop: 'numero_contrato', width: 120},
        {name: 'Cliente', prop: 'nombre_tercero', width: 450},
        {name: 'Fecha inicio', prop: 'fecha_inicio', width: 200},
        {name: 'Fecha fin', prop: 'fecha_final', width: 200},
        {name: 'Valor', prop: 'valor_contrato', width: 150},
        {name: 'Descripcion contrato', prop: 'descripcion_contrato', width: 350},
        {name: 'Modificar', width: 100},
        {name: 'Estado', width: 100},
    ];
    this.columnas.cols = columns;
//}
  }
}
