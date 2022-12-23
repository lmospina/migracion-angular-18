import Settings from '../lib/Settings';
import knex from '../config/db_connection';

import Libs from '../lib/Libs';

import jsRenderTemplate from 'jsrender';
import htmlPdf from 'html-pdf';
import nodemailer from 'nodemailer';
import winston  from 'winston';
import * as fs from 'fs';
import * as pdf from 'html-pdf';

class Global {
    Settings: any;
    htmlPdf: any;
    jsrender: any = ()=>{ require('jsrender');};
    nodemailer: any;
    Libs: any;
    fs: any;

    prbData = {}

    constructor() {
        this.Libs = new Libs();
        this.Settings = Settings;
        // this.jsrender = this.Libs.jsRenderTemplate();
        this.jsrender = ()=>{ require('jsrender');}        
        this.htmlPdf = this.Libs.htmlPdf();
        //this.nodemailer = this.Libs.nodemailer();
        this.nodemailer = nodemailer;
        this.fs = this.Libs.fs();
    } 

    async generatePdf(obj: any = {}) {

        // this.pruebasGH( obj.html);

        console.log("generatePdf ----------- ",obj);
        

        var html = fs.readFileSync('/home/desarrollo2/projets/dusoft_nuevo/dusoft_angular_limpio/src/app/component_modules/ordenescompra/listar-ordenes/prb.html', 'utf8');
        // var html = fs.readFileSync('/home/desarrollo2/projets/dusoft_nuevo/dusoft_angular_limpio/global_helpers/prueba.html', 'utf8');
        // var html = fs.readFileSync('./', 'utf8');
        
        var options: pdf.CreateOptions = { format: 'Letter', localUrlAccess: true, timeout: 100000};
        
        pdf.create(html, options).toFile('/home/desarrollo2/projets/dusoft_nuevo/dusoft_angular_limpio/src/assets/documents_generated/generals/prb.pdf', (err: Error, res: pdf.FileInfo) => {
            if (err) return console.log(err);
            console.log(res); // { filename: '/app/businesscard.pdf' }
        });

        // console.log('generarPdf GH Test ----------------------------- ',obj);
        // if (!obj.html) { obj.html = 'Sin Html!'; console.log("IF SIN HTML -----------------"); }
        // if (!obj.name) { obj.name = 'Reporte'; console.log("IF SIN NAME -----------------"); }
        // // if (!obj.directory) { obj.directory = '../files'; console.log("IF SIN DIRECTORY ----------------- ", obj.directory); }
        // if (!obj.directory) { obj.directory = '../../src/assets/documents_generated/generals'; }

        // obj.name += '_' + (new Date()).getTime() + ".pdf";
        // console.log("generatePdf GH Name ------------------ ", obj.name);
        
        // obj.addressPdf = obj.directory + '/' + obj.name;

        // console.log("generatePdf GH addressPdf ------------------ ", obj.addressPdf);
        // //console.log('before');
        // // const html = (this.jsrender.templates(obj.html)).render(obj.data);
        // const html = obj.html
        // //console.log('obj.addressPdf: ', obj.addressPdf);
        // console.log('html: ------------------------ ', html);

        // return await (this.htmlPdf.create(html).toFile(obj.addressPdf, function (err: any, res: any) {
        //     console.log('Error: ', err);
        //     if (err) throw err;
        //     console.log('res: ', res.filename);
        //     return res.filename.toString();
        // }));
    }

    validarPasswordString(obj: any) {
        const tieneClave = (obj.passNueva) && (obj.passNueva.length);
        let response = {
            valido: true,
            mensaje: (!tieneClave) ? 'Es obligatorio asignar una contraseña, ' : ''
        };

        const validaciones = {
            re_numeros: /[0-9]/,
            re_minusculas: /[a-z]/,
            re_mayusculas: /[A-Z]/
        };

        if (tieneClave) {
            if (obj.passNueva.length < 6) { response.mensaje += "La contraseña debe tener al menos 6 caracteres, "; }
            if (obj.passNueva === obj.userName) { response.mensaje += "La contraseña debe ser diferente al nombre de usuario, "; }
            if (!validaciones.re_numeros.test(obj.passNueva)) { response.mensaje += "La clave debe contener por lo menos un número, "; }
            if (!validaciones.re_minusculas.test(obj.passNueva)) { response.mensaje += "La clave debe tener al menos una letra en minuscula, "; }
            if (!validaciones.re_mayusculas.test(obj.passNueva)) { response.mensaje += "La clave debe tener al menos una letra en mayuscula, "; }
            if (obj.passNueva != obj.confirmarPassNueva) { response.mensaje += "La clave y la confirmación deben coincidir, "; }
        }

        if (response.mensaje.length) response.valido = false;

        response.mensaje = response.mensaje.substring(0, response.mensaje.length - 2);

        return response;
    }

    diferenciafechaActualMs(fecha_anterior: any) {
        var fechaActual: any = Date.now();
        console.log("fecha actual: ", fechaActual, "fecha enviada como parametro: ", fecha_anterior);
        return fechaActual - fecha_anterior
    }

    addDays(date: any, days: any) {
        var result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    fechaFormatoTSWTZ(withTime = false, date: any = new Date(), separador = '-') {
        //por defecto usa la fecha actual y no devuelve tiempo
        const year = date.getFullYear();
        const month = (parseInt(date.getMonth()) + 1 < 10) ? '0' + (parseInt(date.getMonth()) + 1) : date.getMonth() + 1;
        const day = (parseInt(date.getDate()) < 10) ? '0' + date.getDate() : date.getDate();
        const hora = (parseInt(date.getHours()) < 10) ? '0' + date.getHours() : date.getHours();
        const minutes = (parseInt(date.getMinutes()) < 10) ? '0' + date.getMinutes() : date.getMinutes();
        const seconds = (parseInt(date.getSeconds()) < 10) ? '0' + date.getSeconds() : date.getSeconds();
        const time = hora + ':' + minutes + ':' + seconds;

        const dateWithOutTime = year + separador + month + separador + day;
        const dateWithTime = dateWithOutTime + ' ' + time;
        const finishDate = (withTime) ? dateWithTime : dateWithOutTime;

        return finishDate;
    }

    saludo(hora: any) {
        var saludo: any = "";
        if (hora >= 0 && hora < 12) {
            saludo = "Buen Dia,"
        } else if (hora >= 12 && hora < 18) {
            saludo = "Buena Tarde,"
        } else if (hora >= 18 && hora < 0) {
            saludo = "Buena Noche,"
        }
        return saludo;
    }

    // Funcion para enviar correos electronicos usando nodemailer
    async enviarCorreo(to: any, ruta_archivo: any, nombre_archivo: any, subject: any, mensaje: any, emailContestar: any = "mauricio.barrios@duanaltda.com") {
        var fecha: any = new Date();

        console.log("entra en función de envío del email ********************************");

        var smtpTransport: any = this.nodemailer.createTransport({
            host: Settings.email_host, // hostname
            secureConnection: true, // use SSL
            port: Settings.email_port, // port for secure SMTP
            auth: {
                user: Settings.email_sistema,
                pass: Settings.email_sistema_pass
            }
        });

        var settings: any = {
            from: Settings.email_sistema,
            to: to,
            //cc: Settings.email_sistema_copia,
            subject: subject,
            html: this.saludo(fecha.getHours()) + "<br>" + mensaje + '<br><br><p style="color: red;">Si desea contestar este correo escribir a:<br><a href="#">' + emailContestar + "</a></p>"
        };

        if (ruta_archivo !== "") {
            settings.attachments = [{ 'filename': nombre_archivo, 'contents': this.fs.readFileSync(ruta_archivo) }];
        }
        console.log("va a iniciar el envío del email");

        return new Promise((resolve, reject) => {
            const respuestaEnvioEmail = smtpTransport.sendMail(settings, function (error: any, response: any) {
                console.log("luego de la espera del envío del email");
                if (error !== null) {
                    console.log("Error :: ", error);
                    reject({ error: true, payload: error });
                } else {
                    smtpTransport.close();
                    console.log("Correo enviado");
                    resolve({ error: false, payload: "Correo Enviado" });
                }
            });
        })
    }

    async transaccionDecision(status: boolean) {
        var sql = "";

        if (status) {sql = "COMMIT;\n";}
        else {sql = "ROLLBACK;\n";}

        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    async rawSelectResponse(query: any){
        return await query.then((resultado: any) =>{
            console.log('epaaaa ---', resultado);
              return {error:false, payload:resultado.rows};
        }).catch((err: any) => {
            console.log('epaaaa', err);
            return {error:true, payload:err};
        })
    }

    registrarLog(err:any, req:any,nombre:string = 'general', tipo:string = 'i'){
        try {
            let config:object = tipo == 'e' ? {level: 'error', filename: `${Settings.logDir}${nombre}.erros.log`} : {filename: `${Settings.logDir}${nombre}.info.log`};
            const request = {
                url: req.originalUrl,
                body: req.body,
                query: req.query,
                params: req.params
            }
            let logConfiguration:object = {
                format: winston.format.combine(
                    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                    winston.format.json(),
                    winston.format.metadata({ fillExcept: ['message', 'level', 'timestamp'] })
                ), transports: [
                    new winston.transports.File(config)
                ]
            };
            const logger = winston.createLogger(logConfiguration);
            const message:string = `${new Date().getTime()} ${err}`
            switch (tipo) {
                case 'e':
                    logger.error(message, err);
                    logger.error(message, request);
                    break;
                case 'w':
                    logger.warn('obj');
                    break;
                default:
                    logger.info('obj');
            }
        } catch (err) {
            console.log('err', err);
        }
    }
}

export default Global;
