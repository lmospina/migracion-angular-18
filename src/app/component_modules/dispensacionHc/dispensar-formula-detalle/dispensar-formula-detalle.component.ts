import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { DispensacionRealizarEntregaComponent } from '../dispensacion-realizar-entrega/dispensacion-realizar-entrega.component';
import { DispensarAutorizaDispensacionComponent } from '../dispensar-autoriza-dispensacion/dispensar-autoriza-dispensacion.component';
import { LotesMedicamentosFormuladosComponent } from '../lotes-medicamentos-formulados/lotes-medicamentos-formulados.component';
import { subDays, format } from 'date-fns';


@Component({
  selector: 'app-dispensar-formula-detalle',
  templateUrl: './dispensar-formula-detalle.component.html',
  styleUrls: ['./dispensar-formula-detalle.component.scss']
})
export class DispensarFormulaDetalleComponent implements OnInit {

  data = null;
  Documento: any = '';
  paciente: any = '';
  fecha_registro: any = '';
  fecha_formula: any = '';
  evolucion: any = '';
  cantidadPendiente: any = '';

  medicamentosFormulados: any = [];
  // medicamentosFormuladosPendientes: any = [];
  medicamentosTemporales: any = [];
  esFormulaFarmaciaApoyo: boolean = false;

  colums: any = { ...this.tabla.columnas };

  constructor(
    private  service: DispensarFormulangService,
    private router: Router,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public _dialog: NgDialogAnimationService,

  ) {
    this.data = this.router.getCurrentNavigation().extras.state;
   }


  async listarMedicamentosFormulados() {
    var obj = {
      evolucion_id: this.data.evolucion_id,
      esPendiente: this.data.pendientes

    }
    let listaMedicamentosFormulados = await this.service.get('listarMedicamentosFormulados', obj);

    if (this._snackBar.valError(listaMedicamentosFormulados)) return;
    this.medicamentosFormulados = listaMedicamentosFormulados.payload;
    console.log("veamos que hay en el listadoTipoDocumento >>>> ", this.medicamentosFormulados);

    // 1. Creamos un objeto para almacenar las sumas por código
    const totalesPorCodigo = this.medicamentosFormulados.reduce((acc, item) => {
      acc[item.codigo_medicamento] = parseInt((acc[item.codigo_medicamento] || 0)) + parseInt(item.cantidad_entrega);
      return acc;
    }, {});
    
    // 2. Mapeamos el array original para agregar el total sin eliminar registros
    const resultado = this.medicamentosFormulados.map(item => ({
      ...item,
      totalGeneral: totalesPorCodigo[item.codigo_medicamento]
    }));

    // console.log("resultado >>>> ", resultado);

    this.medicamentosFormulados = resultado;

    await this.inicializarTabla();
  }

  async listarMedicamentosFormuladosPendientes() {
    var obj = {
      evolucion_id: this.data.evolucion_id,
      
    }
    let listaMedicamentosFormuladosPendientes = await this.service.get('listarMedicamentosFormuladosPendientes', obj);
    console.log("@@@@@@@@@@@@@@@@@listaMedicamentosFormuladosPendientes>>>>>>>>>>>>>    ",listaMedicamentosFormuladosPendientes);

    if (this._snackBar.valError(listaMedicamentosFormuladosPendientes)) return;
    this.medicamentosFormulados = listaMedicamentosFormuladosPendientes.payload;
    console.log("veamos que hay en el listadoTipoDocumento >>>> ", this.medicamentosFormulados);

    // 1. Creamos un objeto para almacenar las sumas por código
    const totalesPorCodigo = this.medicamentosFormulados.reduce((acc, item) => {
      acc[item.codigo_medicamento] = parseInt((acc[item.codigo_medicamento] || 0)) + parseInt(item.cantidad_entrega);
      return acc;
    }, {});
    
    // 2. Mapeamos el array original para agregar el total sin eliminar registros
    const resultado = this.medicamentosFormulados.map(item => ({
      ...item,
      totalGeneral: totalesPorCodigo[item.codigo_medicamento]
    }));

    // console.log("resultado >>>> ", resultado);
    this.medicamentosFormulados = resultado;
    await this.inicializarTabla();
  }

  async consultarProductoTemporal() {
    var obj = {
      evolucion_id: this.data.evolucion_id
    }
    let listaProductoTemporal = await this.service.get('consultarProductoTemporal', obj);

    if (this._snackBar.valError(listaProductoTemporal)) return;
    this.medicamentosTemporales = listaProductoTemporal.payload;
    console.log("veamos que hay en el medicamentosTemporales >>>> ", this.medicamentosTemporales);

    await this.inicializarTabla();
  }

  async eliminarTemporalFormula(row) {

    console.log("row >>>>>>>>>>> ", row);

    var obj = {
      evolucion_id: row.evolucion_id,
      codigo_producto: row.codigo_producto,
      hc_dispen_tmp_id: row.hc_dispen_tmp_id,
    }

    console.log("veamos que hay en obj de eliminarTemporalFormula >>> ", obj);
    let eliminarItem = await this.service.post('eliminarTemporalFormula', obj);
    if (this._snackBar.valError(eliminarItem)) return;

    if (this.data.pendientes=== 0) {
      await this.listarMedicamentosFormulados();

    } else if(this.data.pendientes=== 1) {

      await this.listarMedicamentosFormuladosPendientes();

    }
    await this.consultarProductoTemporal();

  }

  async dispensarFormula(row) {

    console.log("row >>>>>>>>>>> ", row);
    var obj = {
      evolucion_id:  this.data.evolucion_id,
      codigo_producto: row.codigo_medicamento,
      principioActivo: row.cod_principio_activo,
    }
    this.service.comunicacionesService.showLoader();    
    let cantidadProductoTemporal = await this.service.get('cantidadProductoTemporal', obj);
    this.service.comunicacionesService.hideLoader();      


    this.cantidadPendiente = (cantidadProductoTemporal.payload.length > 0 && 'total' in cantidadProductoTemporal.payload[0] ? cantidadProductoTemporal.payload[0].total: 0);

    if (this._snackBar.valError(cantidadProductoTemporal)) return;
    // console.log("this.cantidadPendiente.total >> ", this.cantidadPendiente[0].total);
    console.log("this.cantidadPendiente >> ", this.cantidadPendiente);


    row.cantidadPendiente = row.totalGeneral - this.cantidadPendiente;
    this.existenciasBodegas(row)
  }

  async existenciasBodegas(row) {

    var obj = {
      evolucion_id: this.data.evolucion_id,
      codigo_producto: row.codigo_medicamento,
      principioActivo: row.cod_principio_activo,
      autorizado: row.sw_autorizado,
      codigoFormaFarmacologica: row.cod_forma_farmacologica,
      pacienteId: row.paciente_id,
      tipoPacienteId: row.tipo_id_paciente,
      esPendiente: this.data.pendientes
    }
    this.service.comunicacionesService.showLoader();

    
    let validarTiempoDispensacion = await this.service.get('validarTiempoDispensacion', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(validarTiempoDispensacion)) {
      return;}

    /**
     * si el resultado de validarTiempoDispensacion quiere decir que se dispenso hace menos de 23 dias
     * y se entra a validar si se el usuario tiene los permisos necesarios para realizar
     * la dispensacion.
     *
     * En caso conttrario que resultado no sea true, se regresa el json con los lotes para relizar la dispensacion.
     */
    if (!(validarTiempoDispensacion.payload.habilitado)) {

      this.service.comunicacionesService.showLoader();
      let obtenerParametrizacionUsuario = await this.service.getAUTH('obtenerParametrizacionUsuario', {});
      this.service.comunicacionesService.hideLoader();
      if (this._snackBar.valError(obtenerParametrizacionUsuario)) {
        return;}

      var opciones = (obtenerParametrizacionUsuario.payload.modulosJson && obtenerParametrizacionUsuario.payload.modulosJson.dispensar_formulas) ? obtenerParametrizacionUsuario.payload.modulosJson.dispensar_formulas.opciones : undefined;

      if (opciones.sw_privilegio_autorizar_confrontado == true) {
        validarTiempoDispensacion.payload.resultado[0].evolucion_Id = this.data.evolucion_id;
        validarTiempoDispensacion.payload.resultado[0].codigo_producto_fo = row.codigo_medicamento;

        let ultimoRegistro = ('ultimoRegistro' in validarTiempoDispensacion.payload)?validarTiempoDispensacion.payload.ultimoRegistro: [];

        const dialogRef = await this._dialog.open(DispensarAutorizaDispensacionComponent, {
          data: {formula: validarTiempoDispensacion.payload.resultado[0], ultimoRegistro},
          maxWidth: '38vw',
          maxHeight: '70vh',
          // height: '80%',
          width: '80%',
          // disableClose: true,
          animation: { to: 'left' }
        });
        dialogRef.afterClosed().subscribe(async result => {
          if (result != null && result != undefined ) {
            await this.__ventana_lotes_medicamentos_formulados(row, obj);
          }
        })

      } else {
        this._snackBar.open("El usuario no posee privilegios para autorizar la dispensacion.");
      }
    } else {
      if (validarTiempoDispensacion.payload.resultado.length > 0) {
        await this.__ventana_lotes_medicamentos_formulados(row, obj);
      } else {
        this._snackBar.open("No hay lotes disponibles.", 'w');
      }
    }
  }

  async __ventana_lotes_medicamentos_formulados(row, campos)
  {
    var obj = {
      cabecera: {...row, evolucion_Id: this.data.evolucion_id},
      campos,
      esFormulaFarmaciaApoyo: this.esFormulaFarmaciaApoyo
    }
    // obj.cabecera.evolucion_Id=this.evolucion;
    const dialogRef = this._dialog.open(LotesMedicamentosFormuladosComponent, {
      data: obj,
      maxWidth: 'none !important',
      maxHeight: '95vh',
      // height: '90%',
      width: '90%',
      // disableClose: true,
      animation: { to: 'left' }
    });

    dialogRef.afterClosed().subscribe(async result => {
      console.log("result en LotesMedicamentosFormuladosComponent >>>> ", result);
      if (this.data.pendientes=== 0) {
        await this.listarMedicamentosFormulados();

      } else if(this.data.pendientes=== 1) {

        await this.listarMedicamentosFormuladosPendientes();

      }
      await this.consultarProductoTemporal();
    })
  }

  async ventanaTipoEntregaFormula(todoPendiente)
  {
    console.log("awwwwwwwwwwwwwwwwwww ----->>> ", this.data);

    var tienePedientes = false;

    this.medicamentosFormulados.forEach(medicamento => {
      console.log("medicamento >>>>>>>>>> ",medicamento);

      tienePedientes =  medicamento.sw_seleccionar_tmp ==0 || medicamento.sw_seleccionar_tmp =='0'? true: tienePedientes;
    });

    if (this.data.pendientes === 1 && todoPendiente ===2) {
      this._snackBar.open("los medicamentos ya se encuentran pendientes.");
      return
    }

    var obj = this.data;
    obj.todoPendiente = todoPendiente;
    obj.tienePedientes = tienePedientes;


    const dialogRef = this._dialog.open(DispensacionRealizarEntregaComponent, {
      data: obj,
      maxWidth: 'none !important',
      // maxHeight: '70vh',
      // height: '80%',
      height: 'auto',
      width: '80%',
      // disableClose: true,
      animation: { to: 'left' }
    });
    dialogRef.afterClosed().subscribe(async result => {
      console.log("DispensacionRealizarEntregaComponent - result >>>> ",result );

      if  ('tipo' in result && result.tipo == 1) {

        if (result.dispensacion != null) {
          await this.generarPDfPendientes(result.dispensacion);
          if (result.dispensacion.todoPendiente ==false){ await this.generarPDFmedicamentosDispensados(result.dispensacion);}
        }

        // const ruta = `dispensacionHc/#/dispensar-formula`;
        const ruta = 'dispensacionHc/DispensacionHc';
        this.router.navigate([ruta]);
      } else {

        if (this.data.pendientes === 0) {
          await this.listarMedicamentosFormulados();

        } else if (this.data.pendientes === 1) {

          await this.listarMedicamentosFormuladosPendientes();

        }
        await this.consultarProductoTemporal();
      }
    })

  }


  /* ------------------------------------------------------------------------------ */
  /* -------------------------------- METODOS PDF --------------------------------- */
  /* ------------------------------------------------------------------------------ */

  async generarPDfPendientes(row)
  {
    console.log("row - generarPDfPendientes >>>>> ", row);

    var obj = {
      evolucion_id: row.evolucion_id,
      tipoPacienteId: row.tipoIdPaciente,
      pacienteId: row.pacienteId,
      validaSms: row?.validaSms,
      telefono: row?.telefono, 
      swDomicilio: row?.swDomicilio,
      todos_Pendientes:0
    }
    let pendietes_hc_PDF = await this.service.post('generarPDfPendientes', obj);
    if (this._snackBar.valError(pendietes_hc_PDF)) return;
    console.log("pendietes_hc_PDF >>>>>>>>> ",pendietes_hc_PDF );

    // var response_html = pendietes_hc_PDF.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../assets/documents_generated/generals/' + pendietes_hc_PDF.payload.namePdf;
    console.log("namePdf>>>>>>>>> ", namePdf);

    window.open(namePdf, '_blank')
  }

  async generarPDFmedicamentosDispensados(row, estado=0)
  {
    console.log("row - generarPDFmedicamentosDispensados >>>>> ", row);
    this.service.comunicacionesService.showLoader();
    var obj = {
      evolucion_id: row.evolucion_id,
      tipoPacienteId: row.tipoIdPaciente,
      pacienteId: row.pacienteId,
      pendientes: estado
    }
    let medicamentos_PDF = await this.service.get('listarMedicamentosDispensados', obj);
    if (this._snackBar.valError(medicamentos_PDF)) return;
    console.log("medicamentos_PDF >>>>>>>>> ",medicamentos_PDF );

    // var response_html = pendietes_hc_PDF.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../assets/documents_generated/generals/' + medicamentos_PDF.payload.namePdf;
    console.log("namePdf>>>>>>>>> ", namePdf);
    setTimeout(async () => {
      this.service.comunicacionesService.hideLoader();
      window.open(namePdf, '_blank')
    }, 2000);
  }

  async volver(){
    this.router.navigate(['dispensacionHc/DispensacionHc']);
  }




  async ngOnInit(): Promise<void> {
    console.log("data >>>>>>> ", this.data);
    this.esFormulaFarmaciaApoyo = this.data.esFormulaFarmaciaApoyo;
    this.Documento = this.data.paciente_id;
    this.paciente = this.data.nombres+ " "+this.data.apellidos;
    var dte = new Date(this.data.fecha_registro)
    this.fecha_registro = format(dte, 'yyyy-MM-dd');;
    this.fecha_formula = this.data.fecha_formulacion;
    this.evolucion = this.data.evolucion_id;
    this.tabla.resizeTable(600);

    if (this.data.pendientes=== 0) {
      await this.listarMedicamentosFormulados();

    } else if(this.data.pendientes=== 1) {

      await this.listarMedicamentosFormuladosPendientes();

    }
    await this.consultarProductoTemporal();

  }

  /********************** INICIA CODIGO TABLA **********************/
  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: 'Codigo',  prop:'codigo_medicamento', width:  150 },
        { name: 'Medicamento',  prop:'descripcion_prod' },
        { name: 'Perioricidad entrega',   prop:'perioricidad_entrega', width:  150 },
        { name: 'Dias tratamiento',  prop:'tiempo_total', width:  150 },
        { name: 'Cant. entregar',  prop:'cantidad_entrega', width:  150 },
        { name: 'Dispensar',  prop:'fecha_finalizacion', width: 150 },
    ];

    let columnsTemporales: any = [
      { name: 'Codigo',  prop:'codigo_producto', width:  150 },
        { name: 'Medicamento',  prop:'descripcion_prod' },
        { name: 'Cantidad',   prop:'cantidad_despachada', width:  150 },
        { name: 'F. Vencimiento',  prop:'fecha_vencimiento', width:  150 },
        { name: 'Lote',  prop:'lote', width:  150 },
        { name: 'Dispensar',  prop:'fecha_finalizacion', width: 50 },
    ];

    this.colums.cols = columns;
    this.colums.colsTmprl = columnsTemporales;
    console.log('this.colums.cols', this.colums.cols);
  }

}
