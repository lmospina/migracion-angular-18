import TemperaturasQuery from './temperaturas.query';
import Global from '../../global_helpers/global.helpers';
import fs from 'fs';
import path from 'path';
import LOGOS from '../../lib/base64';

class TemperaturasHelper {
    query: TemperaturasQuery;
    Glb: Global;

    constructor() {
        this.query = new TemperaturasQuery();
        this.Glb = new Global();
    }

    // async listarNeveras(params: any) {
    //     const data = await this.query.listarNeveras(params);
    //     return data;
    // }

    async registrarTemperatura(obj: any) {

        obj.nevera = await this.query.obtenerNevera(obj);
        console.log('nevera :::::::::::::::', obj.nevera);
        // 2. Verificar si está fuera de rango
        obj.fueraRangoTemp =
            obj.temperatura < obj.nevera.temp_minima ||
            obj.temperatura > obj.nevera.temp_maxima;
        obj.fueraRangoHum =
            obj.humedad < obj.nevera.humedad_minima || obj.humedad > obj.nevera.humedad_maxima;
        console.log('obj :::::::::::::::', obj);
        obj.registro = await this.query.registrarTemperatura(obj);
        console.log('registroInsertado ::::::', obj.registro);
        // 4. Generar alertas si está fuera de rango
        if (obj.fueraRangoTemp || obj.fueraRangoHum) {
            await this.query.generarAlertas(obj);
        }
        return obj.registro;
    }

    // consultarHistorial(id_nevera: number) {
    //     return this.query.consultarHistorial(id_nevera);
    // }

    // consultarAlertasPendientes() {
    //     return this.query.consultarAlertasPendientes();
    // }

    // configurarNevera(config: any) {
    //     return this.query.configurarNevera(config);
    // }

    // marcarAlertaEnviada(id_registro: number) {
    //     return this.query.marcarAlertaEnviada(id_registro);
    // }

    async listarNeverasDashboard(params: any) {
        console.log('🎯 listarNeverasDashboard - PARAMS:', params);
        const result = await this.query.listarNeverasDashboard(params);
        return result;
    }


    async generarPdfTemperaturas(obj){
        // Obtener datos
        const registros = await this.query.listarNeverasDashboard({
            validar: true,
            empresaId: '03',
            centroUtilidadId: '1 ',
            bodegaId: '03',
            fechaInicial: obj.fechaInicial as string,
            fechaFinal: obj.fechaFinal as string,
        });

        const logoDuana = LOGOS.logoDuanaInformes;
        const logoCosmitet = LOGOS.logoCosmitetInformes;

        const datosPdf = {
            archivoHtml: 'reporte_simple.html',
            usuarioImprime: 'Usuario Test',
            serverUrl: process.env.SERVER_URL || 'http://localhost:4006',
            empresa: 'DUANA & CIA LTDA',
            centroUtilidad: 'Centro Test',
            bodega: 'Bodega Test',
            fechaInicial: obj.fechaInicial,
            fechaFinal: obj.fechaFinal,
            fechaGeneracion: new Date().toLocaleDateString('es-ES'),
            registros: registros,
            totalRegistros: registros.length,
            // LOGOS
            logoDuana: logoDuana,
            logoCosmitet: logoCosmitet,
        };

        console.log('🔄 Generando PDF CON LOGOS...');
        const respuestaPdf = await this.__generarPdf(datosPdf);
        return respuestaPdf.payload;
    }

    async __generarPdf(datos: any): Promise<any> {
        console.log('📁 Iniciando generación de PDF...');

        // 1. VALIDACIONES INICIALES (Fail Fast)
        const htmlPath = path.resolve(
            './sources/temperaturas/reports/reporte_simple.html'
        );

        if (!fs.existsSync(htmlPath)) {
            console.error(`❌ NO SE ENCUENTRA EL ARCHIVO HTML: ${htmlPath}`);
            throw new Error(`Template HTML no encontrado en: ${htmlPath}`);
        }

        if (!datos.registros || datos.registros.length === 0) {
            console.warn('⚠️ No hay registros para generar PDF');
            return { error: true, msg: 'No hay registros' };
        }

        // 2. PREPARACIÓN DE DATOS (Lógica de negocio)
        const chartLabels = datos.registros.map((reg: any) => {
            const d = new Date(reg.fecha_registro);
            return d.toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
            });
        });

        const humedadValues = datos.registros.map(
            (reg: any) => Number(reg.humedad) || 0
        );
        const tempValues = datos.registros.map(
            (reg: any) => Number(reg.temperatura) || 0
        );

        // Configuración Chart.js
        const chartConfiguration = {
            type: 'bar',
            data: {
                labels: chartLabels,
                datasets: [
                    {
                        label: 'Humedad (%)',
                        data: humedadValues,
                        backgroundColor: 'rgba(54, 162, 235, 0.6)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1,
                        yAxisID: 'y',
                        order: 2,
                    },
                    {
                        type: 'line',
                        label: 'Temperatura (°C)',
                        data: tempValues,
                        borderColor: '#e74c3c',
                        backgroundColor: 'rgba(231, 76, 60, 0.2)',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: 0.3,
                        yAxisID: 'y1',
                        order: 1,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: false,
                devicePixelRatio: 2,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Humedad (%)',
                            color: '#54a2eb',
                        },
                    },
                    y1: {
                        beginAtZero: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Temperatura (°C)',
                            color: '#e74c3c',
                        },
                        grid: { drawOnChartArea: false },
                    },
                },
                plugins: {
                    legend: { position: 'top' },
                    title: {
                        display: true,
                        text: 'Historial: Humedad y Temperatura',
                    },
                },
            },
        };

        const chartConfigJSON = JSON.stringify(chartConfiguration);

        // 3. CARGA DE RECURSOS EXTERNOS
        console.log('🔄 Cargando recursos (logos)...');

        const [logoDuana, logoCosmitet] = await Promise.all([
            this.Glb.imgageToBase64(
                process.cwd() + '/src/assets/img/logoDuanaInformes.png'
            ),
            this.Glb.imgageToBase64(
                process.cwd() + '/src/assets/img/logoCosmitetInformes.png'
            ),
        ]);

        // 4. ARMADO DEL OBJETO FINAL
        const info = {
            name: this.Glb.ramdom(10) + '_' + this.Glb.dateFrmt1(new Date()),
            htmlUrl: './sources/temperaturas/reports/reporte_simple.html',
            helpers: {
                formatMoney: this.Glb.formatMoney,
                formatDate: (fecha: any) => {
                    if (!fecha) return 'N/A';
                    try {
                        const date = new Date(fecha);
                        return (
                            date.toLocaleDateString('es-ES') +
                            ' ' +
                            date.toLocaleTimeString('es-ES', {
                                hour: '2-digit',
                                minute: '2-digit',
                            })
                        );
                    } catch {
                        return 'Fecha inválida';
                    }
                },
            },
            fechaActual: this.Glb.dateFrmt2(new Date()),
            makeHtml: true,
            nombreUsuario: datos.usuarioImprime,
            serverUrl: datos.serverUrl,
            margin: '100px',
            footer: {
                contents: {
                    default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`,
                },
            },
            format: 'Letter',
            datos: {
                ...datos,
                logoDuana,
                logoCosmitet,
                chartLabels,
                chartConfig: chartConfigJSON,
            },
        };

        const obj = {
            name: info.name,
            html: info.htmlUrl,
            data: { info },
            helpers: info.helpers,
            makeHtml: info.makeHtml,
        };

        // 5. GENERACIÓN DEL PDF
        console.log('🖨️ Generando PDF...');
        const response = await this.Glb.generatePdfNew(obj);
        return response;
    }
}

export default TemperaturasHelper;
