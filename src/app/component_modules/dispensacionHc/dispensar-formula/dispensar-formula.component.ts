import { Component, OnInit } from '@angular/core';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import Tabla from '../../../helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { Router } from "@angular/router";




@Component({
  selector: 'app-dispensar-formula',
  templateUrl: './dispensar-formula.component.html',
  styleUrls: ['./dispensar-formula.component.scss']
})
export class DispensarFormulaComponent implements OnInit {

  loading: boolean = false;
  // filtroBusqueda: string = '';
  filtroBusqueda: string = '37326051';
  tipoBusqueda: any = [];
  fechaInicial: string = '';
  fechaFinal: string = '';
  estadoFormula: any = 0;
  tiposBusqueda = [
    { id: 'EV', descripcion: 'Evolucion' },
    { id: '0', descripcion: 'Formulacion' },
    { id: '1', descripcion: 'Transcripcion' },
    { id: '2', descripcion: 'Form. Insumo' },
    { id: '3', descripcion: 'Trans. Insumo' },
  ];
  listaFormulas: any = [];

  colums: any = { ...this.tabla.columnas };

  listaTipoDocumento: any = [];

  constructor(
    private service: DispensarFormulangService,
    public tabla: Tabla,
    private _snackBar: SnackBarService,
    private router: Router,


  ) { }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  claseInterrutor(dispensacion) {
    if (dispensacion == 0 && this.estadoFormula == 0) {
      return "buttonEstdos _color_white _bg_success btn-xs";
    } else if (dispensacion == 1 && this.estadoFormula == 1) {
      return "buttonEstdos _color_white _bg_success btn-xs";
    }
    else {
      return "buttonEstdos _color_black _bg_light";
    }
  }

  async listarTipoDocumento() {
    let listadoTipoDocumento = await this.service.get('listarTipoDocumento', {});

    if (this._snackBar.valError(listadoTipoDocumento)) return;
    this.listaTipoDocumento = listadoTipoDocumento.payload;
    console.log("veamos que hay en el listadoTipoDocumento >>>> ", this.listaTipoDocumento);
  }

  async listarFormulas(filtro) {

    if (filtro == "") {

      this._snackBar.valError({ error: true, msg: "El campo buscar esta vacio." });
      return;
    }
    this.loading = true;

    var obj = {
      // tipoBusqueda: this.tipoBusqueda.id,
      tipoBusqueda: '0',
      filtroBusqueda: filtro,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      esListarSoloPendiente: false,
    }
    this.listaFormulas = [];

    console.log(" >>>>>>>>>>>>>>>> obj:", obj);

    let listadoFormulas = await this.service.get('listarFormulas', obj);
    if (this._snackBar.valError(listadoFormulas)) return;
    console.log("enserio > listadoFormulas %%%%%%%%%%%%%% ", listadoFormulas);

    this.listaFormulas = listadoFormulas.payload;
    console.log("listadoFormulas>>>> ", this.listaFormulas);
    this.loading = false;
    this.inicializarTabla()
  }
  prueba(row) {
    console.log("row >>>>>>>>>>>>>>", row);

  }

  async dispensar_formula(row, pendientes) {

    let esFormulaFarmaciaApoyo = await this.service.get('esFormulaFarmaciaApoyo', { evolucion_id: row.evolucion_id });
    console.log("esFormulaFarmaciaApoyo >>> ", esFormulaFarmaciaApoyo);
    
    if (this._snackBar.valError(esFormulaFarmaciaApoyo)) return;

    row.pendientes = pendientes
    const ruta = `dispensacionHc/#/dispensar-formula-detalle`;
    this.router.navigate([ruta], { state: row });
  }

  async ngOnInit(): Promise<void> {
    await this.listarTipoDocumento();
    this.tiposBusqueda = this.tiposBusqueda.concat(this.listaTipoDocumento);
    console.log("this.tiposBusqueda >>>> ", this.tiposBusqueda);
    this.tabla.resizeTable(600);
  }

  /********************** INICIA CODIGO TABLA **********************/
  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: '#Evo', prop: 'evolucion_id', width: 140 },
      { name: '#Formula', prop: 'numero_formula', width: 140 },
      { name: '#Identificacio', prop: 'tipo_id_paciente', width: 140 },
      { name: 'Paciente', prop: 'paciente_id', width: 140 },
      { name: 'F.Formulacion', prop: 'fecha_formulacion', width: 140 },
      { name: 'F.Finalizacion', prop: 'fecha_finalizacion', width: 140 },
      { name: '#Entregas', prop: '', width: 140 },
      { name: 'Ajuste', prop: '', width: 140 },
      { name: 'Plan', prop: 'plan_descripcion', width: 140 },
      { name: 'Tipo', prop: 'descripcion_tipo_formula', width: 140 },
      { name: 'Prefijo Empresa', prop: 'prefijo_empresa', width: 140 },
      { name: 'Opc', prop: 'tipo_movimiento', width: 140 },
      { name: 'Estado', prop: '', width: 140 },
    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

}
