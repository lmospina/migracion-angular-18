import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { ro } from 'date-fns/locale';
import { Router } from "@angular/router";
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { global } from '../../../helpers_g/global';
import { RegistroLlamadasComponent } from '../registro-llamadas/registro-llamadas.component';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';

@Component({
    selector: 'app-formulacion-externa',
    templateUrl: './formulacion-externa.component.html',
    styleUrls: ['./formulacion-externa.component.scss']
})
export class FormulacionExternaComponent implements OnInit {

    loading: boolean = false;
    config = { ctrl: this };

    sw_domicilio: boolean = false;
    esUsuarioFarmaciaApoyo: boolean = false;
    opened_: boolean;

    fecha_inicial: string = '';
    fecha_final: string = '';
    tiposBusqueda: any = [];
    tipoBusqueda: any = [];
    listaFormulas: any = [];
    listaFarmaciasApoyo: any = [];


    // identificacion: string = '';
    identificacion: string = '';
    numero_formula: string = '';
    nombre_paciente: string = '';
    filtroBusqueda: string = '';

    colums: any = { ...this.tabla.columnas };


    constructor(
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        private router: Router,
        public _dialog: NgDialogAnimationService,

    ) { }

    async getTiposDocumentos() {
        let tiposDocumentos = await this.service.getTiposDocumentos();
        this.tiposBusqueda = [...this.tiposBusqueda, ...tiposDocumentos];
        this.tipoBusqueda = this.tiposBusqueda[1];
    }


    /**
    * asigna valor a las valirables
    * @param model nombre de la variable
    * @param event valor que se quiere asignar
    */
    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    /**
   * metodo encargado de calcular las horas que transcurrieron desde que se
   * dejo como pendiente la formula a la horas actual
   * @param fechaPen decha pendiente
   * @returns
   */
    calcularhoras(fechaPen) {

        if (fechaPen == null) {
            return 0;
        }
        var fechaActual = new Date();
        var fechaPendiente = new Date(fechaPen);
        var diferenciaEnMilisegundos = fechaActual.getTime() - fechaPendiente.getTime();
        var diferenciaEnDias = Math.floor(diferenciaEnMilisegundos / (1000 * 60 * 60 * 24));
        return diferenciaEnDias;
    }

    /**
       * metodo encargado para dar la clase (color)
       * deacuerdo a cuanto tiempo ha trascurrido
       * desde que se dejo una formula como pendiente
       * con respeto a la hora acutal
       * @param fecha fecha del pendiente
       * @returns
       */
    clase_by_time(fecha) {
        var horas = this.calcularhoras(fecha)
        var index = (horas >= 2) ? 0 : 5;
        return this.tabla.getDescripcionEstadoFormulas(index);
    };

    async UsuarioFarmaciaApoyo() {
        let userFA = await this.service.get('esUsuarioFarmaciaApoyo', {});
        console.log("esFormulaFarmaciaApoyo >>> ", userFA);
        if (this._snackBar.valError(userFA)) return;
        this.esUsuarioFarmaciaApoyo = userFA.payload;
    }


    async buscarFormulas() {


        var obj = {
            fecha_inicial: this.fecha_inicial,
            fecha_final: this.fecha_final,
            nombre_paciente: this.nombre_paciente,
            formula_papel: this.numero_formula,
            tipo_id_paciente: this.tipoBusqueda.id,
            paciente_id: this.identificacion
        }
        let formula = await this.service.get('buscarFormulas', obj);
        if (this._snackBar.valError(formula)) return;
        this.listaFormulas = formula.payload;
        console.log("buscarFormulas >>>>>>>>>> ", this.listaFormulas);


        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }



    async listarFarmaciasApoyo(value = '') {

        this.listaFarmaciasApoyo = [
            {
                id: 'NA',
                descripcion: 'Sin Asignar',
                fecha_creacion: '2023-08-04T15:37:29.275Z',
                fecha_actualzacion: null,
                estado: '1',
                tercero_id: null,
                tipo_id_tercero: null
            }];

        var obj = {
            filtro: value
        }
        let listaFA = await this.service.get('listarFarmaciasApoyo', obj);
        console.log("listaFA >>> ", listaFA);
        if (this._snackBar.valError(listaFA)) return;
        this.listaFarmaciasApoyo = this.listaFarmaciasApoyo.concat(listaFA.payload);
        console.log("listarFarmaciasApoyo>>>> ", this.listaFarmaciasApoyo);
    }

    async nuevaFormula() {
        if (this.esUsuarioFarmaciaApoyo == true) {
            this._snackBar.open("No tiene los permisos necesarios para realizar esta accion", "e");
            return;
        }
        const ruta = `formulacionExterna/Formula`;
        this.router.navigate([ruta], {});
    }

    async dispensacionPendientes(row) {
        console.log("row en dispensacionPendientes >>>>>>> ", row);

        let formula = await this.service.get('esFormulaFarmaciaApoyo', { numero_formula: row.formula_id });
        if (this._snackBar.valError(formula)) return;

        var obj = {
            formula_id: row.formula_id,
            formula_papel: row.formula_papel,
            tipo_id_paciente: row.tipo_id_paciente,
            paciente_id: row.paciente_id,
            plan_id: row.plan_id,
            plan_descripcion: row.plan_descripcion,
            nombre_paciente: row.nombre_paciente,
            fecha_formula: row.fecha_formula,
            direccion: row['direccion'],
            telefono: row['telefono'],
            telefono2: row['telefono2'],
            observacion_domicilio: row['observacion_domicilio'],
            tipoDptoId: row['tipo_dpto_id'],
            tipoMpioId: row['tipo_mpio_id'],
            sw_domicilio: row['sw_domicilio'],
            domicilio: this.sw_domicilio,
            valor_cuota_moderadora: row['valor_cuota_moderadora']
        }
        console.log("OBJ en dispensacionPendientes >>>>>>> ", obj);

        const ruta = `formulacionExterna/formulacion-externa-pendientes`;
        this.router.navigate([ruta], { state: obj });
    }


    /**
    * muestra cual es la farmacia  de apoyo a la cual esta asiganada la formula
    * @param farmaciaApoyo farmcia de apoyo de la formula
    * @returns
    */
    mostrarFarmaicaApoyoSeleccionada(farmaciaApoyo) {
        if (farmaciaApoyo == null) {
            return this.listaFarmaciasApoyo[0];
        } else {

            var farmaciaSeleccionada = null;
            this.listaFarmaciasApoyo.forEach(function (element) {
                if (element.id == farmaciaApoyo) {
                    farmaciaSeleccionada = element;
                }
            });
            return farmaciaSeleccionada;
        }
    }

    resitroLlamadas(formula) {
        const dialogRef = this._dialog.open(RegistroLlamadasComponent, {
            data: formula,
            height: 'auto',
            width: '80%',
            disableClose: true,
            animation: { to: 'left' }
        });
        dialogRef.afterClosed().subscribe(async result => {
        })
    }

    async asignarPendientesFarmaciaApoyo(row) {
        var obj = {
            formula_id: row.formula_id,
            farmaciaApoyo: row.farmacia_apoyo || 'NA'
        }

        let pendienteFaAsignado = await this.service.post('asignarPendientesFarmaciaApoyo', obj);
        console.log("pendienteFaAsignado>>>> ", pendienteFaAsignado);
        if (this._snackBar.valError(pendienteFaAsignado)) return;
        this._snackBar.open(pendienteFaAsignado.payload, "s");

    }

    seleccionarFarmaciaApoyo(index, farmacia) {
        this.listaFormulas[index].farmacia_apoyo = farmacia.id
    }

    onChangeDomicilio() {
        this.sw_domicilio = !this.sw_domicilio;
        console.log("sw_domicilio >>>>> ", this.sw_domicilio);

    };


    async imprimirPdf(row = null, tipoPdf) {
        let respuestaPdf = (await this.service.post(tipoPdf, { ...row, valida_sms: false })).payload
        if (this._snackBar.valError(respuestaPdf)) return;
        console.log("1", respuestaPdf)
        respuestaPdf.pdf ? global.visualizarBASE64(respuestaPdf.pdf) : global.visualizarBASE64(respuestaPdf)

        if (tipoPdf = 'imprimirTodoDispensado') {
            let pdfAutorizaciones = (await this.service.get('obtenerPdfAutorizacion', { ...row })).payload
            if (this._snackBar.valError(respuestaPdf)) return;

            if (Array.isArray(pdfAutorizaciones)) {
                pdfAutorizaciones.forEach((item: any) => {
                    const pdf = item?.pdf_autorizacion;
                    console.log("2", pdf)
                    if (pdf) global.visualizarBASE64(pdf);
                });
            } else {
                const pdf = pdfAutorizaciones?.pdf_autorizacion;
                console.log("3", pdf)
                if (pdf) global.visualizarBASE64(pdf);
            }
        }
    }

    async ngOnInit(): Promise<void> {
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(600);

        await this.UsuarioFarmaciaApoyo()
        this.getTiposDocumentos();
        this.listarFarmaciasApoyo();
    }

    subscribeOpenedMenu() {
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
    }

    inicializarTabla() {
        let columns: any = [];
        if (this.esUsuarioFarmaciaApoyo == true) {
            columns = [
                { name: '#Formula', prop: 'formula_papel', width: 140 },
                { name: '#ENTREGA', prop: 'numero_entrega', width: 50 },
                { name: 'IDENTIFICACION', prop: '', width: 110 },
                { name: 'PACIENTE', prop: 'nombre_paciente', width: 240 },
                { name: 'F. REGISTRO', prop: 'fecha_registro', width: 80 },
                { name: 'PLAN', prop: 'plan_descripcion', width: 210 },
                { name: 'FARMACIA ORIGEN', prop: '', width: 150 },
                { name: 'OPC', prop: '', width: 50 },
            ];
        } else {

            columns = [
                { name: '#FORMULA', prop: 'formula_papel', width: 100 },
                { name: '#ENTR', prop: 'numero_entrega', width: 50 },
                { name: 'IDENTIFICACION', prop: '', width: 110 },
                { name: 'PACIENTE', prop: 'nombre_paciente', width: 240 },
                { name: 'F. REGISTRO', prop: 'fecha_registro', width: 80 },
                { name: 'PLAN', prop: 'plan_descripcion', width: 210 },
                { name: 'TIEMPO TRANSCURRIDO', prop: '', width: 100 },
                { name: 'FARMACIA APOYO', prop: '', width: 150 },
                { name: 'OPC', prop: '', width: 50 },
                { name: 'ENVIAR', prop: '', width: 50 },
            ];
        }

        this.colums.cols = columns;

    }

}
