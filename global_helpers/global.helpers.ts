import { Request } from 'express';
import Settings from '../lib/Settings';
import { requestContext } from '../lib/context';
import knex from '../config/db_connection';
import { format as fnsFormat, parseISO } from 'date-fns'
import Libs from '../lib/Libs';
import Cnts, { ESTADOS_PEDIDO } from '../lib/Constants';
import { glob } from './glob';
import { format } from 'sql-formatter';
import Redis from '../config/redis';
import { parse, Parser } from 'json2csv';
import jsRenderTemplate from 'jsrender';
import htmlPdf from 'html-pdf';
import nodemailer from 'nodemailer';
import winston from 'winston';
import fs from 'fs';
import logger from './logger';

import { subDays, format as format_date, isWeekend, differenceInMinutes } from 'date-fns';
import Holidays from "date-holidays";
import fetch from 'node-fetch';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { PDFDocument } from 'pdf-lib';
import puppeteer from 'puppeteer';
import { pathToFileURL } from 'url';
import path from 'path';
import { z } from 'zod';

dotenv.config(); // Cargar variables de entorno
const SECRET_KEY = process.env.SECRET_KEY || '3b6f9e8a1c2d4f5a7e9b0c1d2e3f4a5b'; // 32 caracteres
const IV_KEY = process.env.IV_KEY || '8f4e2d1c9b6a7f3e';

interface IRequestContext {
    trx: any;
    newToken?: string;
}


class Global {

    Settings: any;
    // htmlPdf: any;
    jsrender: any = () => { require('jsrender'); };
    nodemailer: any;
    Libs: any;
    fs: any;
    redis_client: any;
    prbData = {}
    format1: string = 'MM-dd-yyyy';
    format2: string = 'MM-dd-yyyy HH:mm:ss';
    format3: string = 'dd-MM-yyyy';
    format4: string = 'yyyy-MM-dd HH:mm:ss';
    format5: string = 'yyyy-MM-dd';
    format6: string = 'HH:mm:ss';
    format7: string = 'dd/MM/yyyy';

    hd: Holidays;
    format_date = format_date;


    constructor() {
        this.Libs = new Libs();
        this.Settings = Settings;
        // this.jsrender = this.Libs.jsRenderTemplate();
        this.jsrender = jsRenderTemplate
        // this.htmlPdf = htmlPdf;
        //this.nodemailer = this.Libs.nodemailer();
        this.nodemailer = nodemailer;
        this.fs = this.Libs.fs();
        this.redis_client = new Redis().redis_client;
        this.hd = new Holidays("co");
    }

    rangoFechaValidacionDespachos() {
        const date0 = new Date();
        let year = date0.getFullYear();
        let month = ((date0.getMonth()) + 1).toString();
        const day = '01'//'0' + (parseInt(date0.getDate()));

        if (parseInt(month) > 6) {
            month = '0' + (parseInt(month) - 2);//antes 6
        } else {
            year = year - 1;
            month = ((parseInt(month) + 12) - 2).toString();//antes 6
            month = (parseInt(month) > 12) ? '0' + 12 : '0' + month;
        }
        const date = year + '-' + month.substring(month.length - 2) + '-' + day.substring(day.length - 2);

        return date;
    }

    formatMoney(num) {
        var numero = parseFloat(num) || 0;
        return "$" + numero.toFixed(2).replace(".", ",").replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.");
    }


    //DUSOFT VIEJO
    money(numberComplete, decimalsNeeded = 2) {
        numberComplete = this.decimals(numberComplete, decimalsNeeded);
        let valorEntero = numberComplete.split('.')[0];
        let valorDecimal = numberComplete.split('.')[1];
        let regexp = /(\d+)(\d{3})/;

        while (regexp.test(valorEntero))
            valorEntero = valorEntero.replace(regexp, '$1' + '.' + '$2');

        return valorEntero + ',' + valorDecimal;
    }


    decimals(number, decimalsNeeded = 2) {
        if (!number || !number.toString()) number = 0;

        number = number.toString();
        if (number.lastIndexOf('.') === -1) { number += '.'; }

        for (let i = 0; i < decimalsNeeded; i++) { number += '0'; }

        return number.substring(0, (number.lastIndexOf('.') + (decimalsNeeded + 1)));
    }


    numeroLetra(valor) {
        var n = parseFloat(valor).toFixed(2); //se limita a dos decimales, no sabía que existía toFixed() :)
        var p = n.toString().substring(n.toString().indexOf(".") + 1); //decimales
        var t = "";
        t = this.numeroDecimalLetra(n);

        if (p) {
            t += " coma " + (parseFloat(p) == 0 ? 'cero ' : this.numeroDecimalLetra(p));
        }

        t = t.replace("  ", " ");

        return t;
    }


    async writeFile(ruta, datos) {
        try {
            await fs.promises.writeFile(ruta, datos);
            console.log('name :::::::::::::::::', ruta);
        } catch (err) {
            throw { msg: `Error al generar pdf ${ruta}`, errorOriginal: err };
        }
    }

    numeroDecimalLetra(n) {
        var o = new Array("diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve");
        var u = new Array("cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve");
        var d = new Array("", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa");
        var c = new Array("", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos");
        n = parseFloat(n).toFixed(2); //se limita a dos decimales, no sabía que existía toFixed() :)
        var m = n.toString().substring(0, n.toString().indexOf(".")); //número sin decimales
        m = parseFloat(m).toString().split("").reverse(); //tampoco que reverse() existía :D
        var t = "";

        //Se analiza cada 3 dígitos
        for (var i = 0; i < m.length; i += 3) {
            var x = t;
            //formamos un número de 2 dígitos
            var b = m[i + 1] != undefined ? parseFloat(m[i + 1].toString() + m[i].toString()) : parseFloat(m[i].toString());
            /*analizamos el 3 dígito*/
            t = m[i + 2] != undefined ? (c[m[i + 2]] + " ") : "";
            t += b < 10 ? u[b] : (b < 30 ? o[b - 10] : (d[m[i + 1]] + (m[i] == '0' ? "" : (" y " + u[m[i]]))));
            t = t == "ciento cero" ? "cien" : t;
            if (2 < i && i < 6)
                t = t == "uno" ? "mil " : (t.replace("uno", "un") + " mil ");
            if (5 < i && i < 9)
                t = t == "uno" ? "un millón " : (t.replace("uno", "un") + " millones ");
            t += x;

        }

        return t;
    }
    //DUSOFT VIEJO

    /**
     * Encripta un texto usando AES-256-CBC
     * @param text Texto a encriptar
     * @returns Texto encriptado en base64
     */
    async encryptPassword(text: string): Promise<string> {
        const iv = Buffer.from(IV_KEY, 'utf-8');
        const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(SECRET_KEY, 'utf-8'), iv);
        let encrypted = cipher.update(text, 'utf-8', 'hex');
        encrypted += cipher.final('hex');
        return encrypted;
    }

    /**
     * Desencripta un texto en base64 usando AES-256-CBC
     * @param encryptedText Texto encriptado en base64
     * @returns Texto desencriptado
     */
    async decryptPassword(encryptedText: string): Promise<string> {
        const iv = Buffer.from(IV_KEY, 'utf-8');
        const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(SECRET_KEY, 'utf-8'), iv);
        let decrypted = decipher.update(encryptedText, 'hex', 'utf-8');
        decrypted += decipher.final('utf-8');
        return decrypted;
    }

    /**
     * Envía un SMS utilizando la API de 360nrs.com
     * @param {string} apiUrl - URL de la API de 360NRS para enviar el SMS
     * @param {string} username - Usuario de la cuenta en 360nrs.com
     * @param {string} password - Contraseña de la cuenta en 360nrs.com
     * @param {string} from - Número de teléfono que envía el SMS
     * @param {string[]} to - Números de teléfono que recibirán el SMS
     * @param {string} message - Contenido del SMS
     * @returns {Promise<any>} - Promesa que se resuelve con el resultado de la API
     */
    async envioSMS(apiUrl: string, username: string, password: string, from: string, to: string[], message: string): Promise<any> {

        if (!Settings.enviarSms) {
            logger.info('SMS deshabilitado por configuración.');
            return [];
        }

        logger.info(`Iniciando el envío de SMS a ${to.join(', ')}`);

        logger.info(`Api utilizada: ${apiUrl}`);

        // Codifica las credenciales en Base64 para la autenticación
        const authHeader = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
        logger.info('Credenciales codificadas correctamente.');
        try {
            // Log del payload antes de enviar la solicitud
            logger.info(`Payload del SMS: ${JSON.stringify({ from, to, message })}`);

            // Realiza la petición HTTP para enviar el SMS
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': authHeader,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ from, to, message }),
            });

            logger.info(`Solicitud enviada a la API: ${apiUrl}`);

            // Convierte la respuesta en JSON y la retorna
            const data = await response.json();
            logger.info(`Respuesta de la API: ${JSON.stringify(data)}`);

            return data;
        } catch (error) {
            logger.error(`Error al enviar el SMS: ${error}`);
            throw { msg: error };
        }
    }

    /**
     * Función asíncrona para unir dos PDFs desde cadenas base64.
     * @param {string} b64Pdf1 - El primer PDF en formato base64.
     * @param {string} b64Pdf2 - El segundo PDF en formato base64.
     * @returns Un string de los dos Base64 unidos
     */
    async mergeBase64PDFs(b64Pdf1, b64Pdf2) {
        try {
            // 1. Decodificar las cadenas base64 a buffers de bytes

            if (b64Pdf1 == null || b64Pdf1 == 'null') {
                return b64Pdf2;
            } else if (b64Pdf2 == null || b64Pdf2 == 'null') {
                return b64Pdf1;
            }

            const pdfBytes1 = Buffer.from(b64Pdf1, 'base64');
            const pdfBytes2 = Buffer.from(b64Pdf2, 'base64');

            // 2. Cargar los documentos PDF desde los buffers
            const pdfDoc1 = await PDFDocument.load(pdfBytes1);
            const pdfDoc2 = await PDFDocument.load(pdfBytes2);

            // 3. Crear un nuevo documento PDF donde se unirán los otros
            const pdfDocUnido = await PDFDocument.create();

            // 4. Copiar las páginas del primer PDF al documento unido
            const paginas1 = await pdfDocUnido.copyPages(pdfDoc1, pdfDoc1.getPageIndices());
            for (const pagina of paginas1) {
                pdfDocUnido.addPage(pagina);
            }

            // 5. Copiar las páginas del segundo PDF al documento unido
            const paginas2 = await pdfDocUnido.copyPages(pdfDoc2, pdfDoc2.getPageIndices());
            for (const pagina of paginas2) {
                pdfDocUnido.addPage(pagina);
            }

            // 6. Guardar el resultado
            // OPCIÓN A: Guardar el PDF unido en un archivo
            //   const pdfUnidoBytes = await pdfDocUnido.save();
            //   fs.writeFileSync('pdf-unido.pdf', pdfUnidoBytes);
            //   console.log('¡PDF unido y guardado como "pdf-unido.pdf" exitosamente!');

            // OPCIÓN B: Convertir el PDF unido de vuelta a base64 (por si necesitas enviarlo en una API)
            const pdfUnidoBase64 = await pdfDocUnido.saveAsBase64();
            // console.log("\nPDF unido en formato base64:\n", pdfUnidoBase64);

            return pdfUnidoBase64;

        } catch (error) {
            console.error('Error al unir los PDFs:', error);
        }
    }


    async obtenerAutorizacionFact(paramFact) {
        let tokenData = await this.getRds('bdata-token');
        if (tokenData) {
            let token = JSON.parse(tokenData);
            const fechaToken = parseISO(token.createdAt);
            if (differenceInMinutes(new Date(), fechaToken) < 55) {
                console.log('✅ Usando token de caché (Redis)');
                return token;
            }
        }
        console.log('✅ Me voy por consulta papa');
        return await this.fetchConsultaAutorizacionFact(paramFact);
    }


    obtenerNombreMes(mesInput) {
        const meses = [
            "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
            "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
        ];
        return meses[mesInput - 1] || "";
    }


    async fetchConsultaAutorizacionFact(paramFact) {
        const body = {
            "grant_type": paramFact.grant_type,
            "scope": paramFact.scope_id,
            "client_id": paramFact.client_id,
            "client_secret": paramFact.client_secret
        };

        const options = {
            method: 'POST',
            body: JSON.stringify(body), // ⬅️ Enviando JSON
            headers: {
                // Se debe declarar el Content-Type como JSON
                'Content-Type': 'application/json; charset=utf-8'
            }
        };
        let data = await this.fetch(paramFact.url_auth, { options });
        data.createdAt = new Date().toISOString();
        await this.setRds('bdata-token', JSON.stringify(data));
        return data;
    }

    /**
     *
     * @param obj
     * @returns
     */
    // async generatePdf(obj: any, options = null) {
    //     if (!options) options = null;

    //     return Promise.resolve().then(() => {
    //         let data = obj.data.info;
    //         let htmlUrl = obj.html;
    //         let namePdf = obj.name;
    //         let helpers = obj.helpers;
    //         let respuesta: any;
    //         let promesa_1;
    //         let promesa_2;
    //         let promesa_3;

    //         console.log(obj);

    //         const html = this.jsrender.templates(htmlUrl).render(data, helpers);
    //         logger.info(`Ruta Assets : ${Settings.rutaAssets}`);

    //         if (obj.makeHtml) {
    //             promesa_1 = new Promise((resolve, reject) => {
    //                 fs.writeFile(`${Settings.rutaAssets}/documents_generated/generals/${namePdf}.html`, html, (err) => {
    //                     if (err) {
    //                         logger.error(`Error creando HTML: ${err}`);
    //                         console.log("promesa_1 ---------------- ", err);
    //                         reject(err); return;
    //                     }


    //                     logger.info(`HTML creado correctamente: ${namePdf}.html`);
    //                     console.log(`\nHtml creado correctamente! ${namePdf}` + '.html');
    //                     resolve(namePdf);
    //                 });
    //             });
    //         }

    //         console.log('antes :::::::::::::::::', './src/assets/documents_generated/generals');
    //         console.log('despues :::::::::::::::::', `${Settings.rutaAssets}/documents_generated/generals`);

    //         promesa_2 = new Promise((resolve, reject) => {
    //             htmlPdf.create(html, options).toFile(`${Settings.rutaAssets}/documents_generated/generals/${namePdf}.pdf`, (err, res) => {
    //                 if (err) {
    //                     console.error('Error creando PDF:', err);
    //                     console.error(' Tipo de error:', typeof err);

    //                     if (err instanceof Error) {
    //                         console.error(' Stacktrace:\n', err.stack);
    //                     } else {
    //                         console.error(' Error no es una instancia de Error:', JSON.stringify(err, null, 2));
    //                     }

    //                     console.error(' HTML enviado (primeros 500 caracteres):', html.slice(0, 500));
    //                     console.error(' Opciones de generación:', options);

    //                     logger.error(`Error creando PDF: ${err instanceof Error ? err.stack : JSON.stringify(err, null, 2)}`);
    //                     respuesta = { error: true, payload: err };
    //                     reject(respuesta);
    //                 } else {
    //                     respuesta = { error: false, payload: { namePdf: namePdf + '.pdf' } };
    //                     console.log(` PDF creado correctamente: ${namePdf}.pdf`);
    //                     logger.info(` PDF creado correctamente: ${namePdf}.pdf`);
    //                     resolve(respuesta);
    //                 }
    //             });
    //         });


    //         promesa_3 = new Promise<Buffer>((resolve, reject) => {
    //             htmlPdf.create(html, options).toBuffer((err, buffer) => {
    //                 if (err) {
    //                     logger.error(`Error creando PDF en buffer: ${err}`);
    //                     console.log('Error creando el PDF en buffer:', err);
    //                     reject(err);
    //                 } else {
    //                     logger.info('PDF creado en memoria');
    //                     console.log(`\nPDF creado correctamente en memoria!`, buffer);
    //                     resolve(buffer);
    //                 }
    //             });
    //         });

    //         return Promise.all([promesa_1, promesa_2, promesa_3]);
    //     }).then(response => {
    //         const pdfBuffer = response[2];
    //         const pdfBase64 = pdfBuffer.toString('base64');
    //         response[1].payload.base64 = pdfBase64
    //         logger.info('Proceso de generación de PDF completado correctamente');
    //         // Devolver la respuesta existente junto con el PDF en base64
    //         return {
    //             ...response[1],
    //         };
    //     }).catch(err => {
    //         logger.error(`Error en generatePdf: ${err}`);
    //         console.log('Error es: ', err);
    //         throw err;
    //     });
    // }

    async generateBrowser() {
        const browser = await puppeteer.launch({
            headless: true,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--allow-file-access-from-files',        
                '--disable-dev-shm-usage',
                '--disable-bluetooth',
                '--disable-features=Bluetooth',
            ]
        });
        return browser;
    }







    async generatePdfNew(obj: any, options: any = {}, browserExterno = null) {
        let browser = browserExterno;
        let htmlSuccess = false;
        let pdfSuccess = false;
        let pdfBuffer: Buffer | null = null;

        // Ruta donde guardaremos el HTML (temporal o permanente)
        const pathHtml = `${Settings.rutaAssets}/documents_generated/generals/${obj.name}.html`;

        try {
            const data = obj.data.info;
            const htmlUrl = obj.html;
            const namePdf = obj.name;
            const helpers = obj.helpers;

            // 1. Renderizar el HTML con JSRender
            const htmlContent = this.jsrender.templates(htmlUrl).render(data, helpers);

            // -----------------------------------------------------------------------
            // CAMBIO 1: Guardar el HTML FÍSICAMENTE antes de lanzar Puppeteer
            // Puppeteer necesita que el archivo exista para cargar las imágenes relativas
            // -----------------------------------------------------------------------
            await fs.promises.writeFile(pathHtml, htmlContent);
            if (obj.soloHtml === true) {
                return {
                    error: false,
                    payload: {
                        nameHtml: obj.name + '.html',
                        path: pathHtml,
                        content: htmlContent // Opcional: devolver el contenido
                    },
                };
            }
            htmlSuccess = true;

            // -----------------------------------------------------------------------
            // CAMBIO 2: Lógica de Puppeteer Secuencial
            // -----------------------------------------------------------------------
            if (!browser) {
                browser = await this.generateBrowser();
                console.log('SI IINICIOOOO BROWAWE::::::::::::::::::::::::::::::::::::::::::::::');
            } else {
                console.log('NO IINICIOOOO BROWAWE (Usando existente)::::::::::::::::::::::::::::::::::::::::::::::');
            }

            const page = await browser.newPage();

            // Convertimos la ruta del disco a una URL tipo file://
            // Ejemplo: /var/www/archivo.html -> file:///var/www/archivo.html
            const fileUrl = pathToFileURL(path.resolve(pathHtml)).href;

            // Usamos goto en lugar de setContent para que reconozca el origen local
            await page.goto(fileUrl, { waitUntil: 'networkidle0' });

            const puppeteerOptions: any = {
                format: 'A4',
                printBackground: true,
                landscape: options.landscape === true,
                margin: {
                    top: obj.margin || '10px',
                    bottom: (obj.footer) ? '40px' : (obj.margin || '10px'),
                    left: obj.margin || '10px',
                    right: obj.margin || '10px',
                }
            };

            // Manejo de Header y Footer (Igual que tenías)
            if (obj.header || obj.footer) {
                puppeteerOptions.displayHeaderFooter = true;
                // Header vacío para que no pinte la fecha/url por defecto
                puppeteerOptions.headerTemplate = '<div></div>';
                if (obj.footer && obj.footer.contents && obj.footer.contents.default) {
                    let footerTpl = obj.footer.contents.default
                        .replace(/{{page}}/g, '<span class="pageNumber"></span>')
                        .replace(/{{pages}}/g, '<span class="totalPages"></span>');
                    puppeteerOptions.footerTemplate = footerTpl;
                } else {
                    puppeteerOptions.footerTemplate = '<div></div>';
                }
                puppeteerOptions.headerTemplate = '<div></div>';
            }

            // Generar el Buffer
            const buffer = await page.pdf(puppeteerOptions);
            pdfBuffer = Buffer.from(buffer);
            pdfSuccess = true;

            // Guardar el PDF en disco
            const pathPdf = `${Settings.rutaAssets}/documents_generated/generals/${namePdf}.pdf`;
            await fs.promises.writeFile(pathPdf, pdfBuffer);

            // -----------------------------------------------------------------------
            // CAMBIO 3: Limpieza (Si el usuario NO quería el HTML)
            // -----------------------------------------------------------------------
            // Como obligamos a crear el HTML para que Puppeteer leyera las imágenes,
            // ahora lo borramos si obj.makeHtml era false.
            if (!obj.makeHtml) {
                await fs.promises.unlink(pathHtml).catch(err => console.log('No se pudo borrar temporal', err));
                // Marcamos htmlSuccess false porque técnicamente no "quedó" el archivo, si eso es lo que espera tu lógica
                htmlSuccess = false;
            }

            // Retorno de respuesta
            if (pdfSuccess) { // Priorizamos el éxito del PDF
                const pdfBase64 = pdfBuffer ? await pdfBuffer.toString('base64') : null;
                return {
                    error: false,
                    payload: {
                        namePdf: obj.name + '.pdf',
                        base64: pdfBase64,
                    },
                };
            } else {
                throw { msg: 'Error generando PDF' };
            }

        } catch (error) {
            logger.error(`Error en generatePdf: ${error}`);
            throw error;
        } finally {
            // Cerrar navegador si fue creado aquí
            if (!browserExterno && browser) {
                console.log('cierrooo :::::::::::::::::::::::::::.');
                await browser.close();
            }
        }
    }

    async generatePdf(obj: any, options = null) {
        // Establecer opciones por defecto
        if (!options) options = null;

        let htmlSuccess = false;
        let pdfSuccess = false;
        let pdfBuffer: Buffer | null = null;

        return Promise.resolve().then(() => {
            const data = obj.data.info;
            const htmlUrl = obj.html;
            const namePdf = obj.name;
            const helpers = obj.helpers;

            const html = this.jsrender.templates(htmlUrl).render(data, helpers);


            // Guardar HTML solo si obj.makeHtml es true
            const promesa_1 = obj.makeHtml
                ? new Promise((resolve, reject) => {
                    fs.writeFile(`${Settings.rutaAssets}/documents_generated/generals/${namePdf}.html`, html, (err) => {
                        if (err) {
                            logger.error(`Ruta Assets : ${Settings.rutaAssets}`);
                            logger.error(`Error creando HTML: ${err}`);
                            reject(err);
                        } else {
                            // logger.info(`HTML creado correctamente: ${namePdf}.html`);
                            htmlSuccess = true;
                            resolve(namePdf);
                        }
                    });
                })
                : Promise.resolve();

            // Generar PDF en memoria y guardarlo en disco
            const promesa_2 = new Promise<Buffer>((resolve, reject) => {
                htmlPdf.create(html, options).toBuffer((err, buffer) => {
                    if (err) {
                        logger.error(`Error creando PDF en buffer: ${err}`);
                        reject(err);
                    } else {
                        // logger.info('PDF creado en memoria');
                        pdfSuccess = true;
                        pdfBuffer = buffer;

                        // Guardar en disco
                        fs.writeFile(`${Settings.rutaAssets}/documents_generated/generals/${namePdf}.pdf`, buffer, (err) => {
                            if (err) {
                                logger.error(`Error guardando PDF en disco: ${err}`);
                                reject(err);
                            } else {
                                // logger.info(`PDF guardado en disco: ${namePdf}.pdf`);
                                resolve(buffer);
                            }
                        });
                    }
                });
            });

            return Promise.allSettled([promesa_1, promesa_2]);
        })
            .then(results => {
                // Si al menos uno tuvo éxito, retornar respuesta exitosa
                if (htmlSuccess || pdfSuccess) {
                    const pdfBase64 = pdfBuffer ? pdfBuffer.toString('base64') : null;

                    // logger.info('Proceso de generación de PDF/HTML completado con éxito parcial');

                    return {
                        error: false,
                        payload: {
                            namePdf: obj.name + '.pdf',
                            base64: pdfBase64,
                        },
                    };
                }

                // Si ambos fallaron, lanzar error
                throw new Error('Error en la generación del HTML y del PDF');
            })
            .catch(err => {
                logger.error(`Error en generatePdf: ${err}`);
                throw err;
            });
    }




    /**
     *
     * @param obj
     * @returns
     */
    async generatePdf_old(obj: any, options = null) {
        if (!options) options = null;
        return Promise.resolve().then(() => {
            let data = obj.data.info
            let htmlUrl = obj.html
            let namePdf = obj.name
            let helpers = obj.helpers
            let respuesta: any;
            let promesa_1;
            let promesa_2;

            const html = this.jsrender.templates(htmlUrl).render(data, helpers);

            if (obj.makeHtml) {
                promesa_1 = new Promise((resolve, reject) => {
                    fs.writeFile(`${Settings.rutaAssets}/documents_generated/generals/${namePdf}.html`, html, (err) => {
                        if (err) {
                            console.log("promesa_2 ---------------- ", err);
                            reject(err); return;
                        }

                        console.log(`\nHtml creado correctamente! ${namePdf}` + '.html');
                        resolve(namePdf);
                    });

                })
            }

            console.log('antes :::::::::::::::::', './src/assets/documents_generated/generals');
            console.log('despues :::::::::::::::::', `${Settings.rutaAssets}/documents_generated/generals`);

            promesa_2 = new Promise(function (resolve, reject) {

                htmlPdf.create(html, options).toFile(`${Settings.rutaAssets}/documents_generated/generals/${namePdf}.pdf`, (err, res) => {
                    if (err) {
                        respuesta = { error: true, payload: err }
                        reject(respuesta)
                    } else {
                        respuesta = { error: false, payload: { namePdf: namePdf + '.pdf' } }
                        console.log(`\nPDF creado correctamente! ${namePdf}` + '.pdf');
                        resolve(respuesta)
                    };
                })

            });

            return Promise.all([promesa_1, promesa_2])
        }).then(response => {
            return response[1];
        }).catch(err => {
            console.log('Error es: ', err);
            throw err;
        });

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

    diferenciafechaActualMsDias(fecha_1: any, fecha_2 = null) {
        const fecha1 = new Date(fecha_1);
        const fecha2 = fecha_2 ? new Date(fecha_2) : new Date();

        console.log("fecha_1: ", fecha_1, "fecha1: ", fecha1);
        console.log("fecha2: ", fecha2, "fecha2: ", fecha2);


        // Calcular la diferencia en milisegundos
        const diferenciaEnMilisegundos = fecha2.getTime() - fecha1.getTime();

        // Convertir la diferencia de milisegundos a días
        const diferenciaEnDias = Math.floor(diferenciaEnMilisegundos / (1000 * 60 * 60 * 24));

        return Math.floor(diferenciaEnDias);

    }

    addDays(date: any, days: any) {
        var result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    restarDays(date: any, days: any) {
        var result = new Date(date);
        result.setDate(result.getDate() - days);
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
    async enviarCorreo(to: any, ruta_archivo: any, nombre_archivo: any, subject: any, mensaje: any, emailContestar: any = "mauricio.barrios@duanaltda.com", type = { p: 'pdf' }) {
        var fecha: any = new Date();

        console.log("entra en función de envío del email ********************************");

        // Este se utiliza con el colombiahosting pero no funciona validar con el inge
        // var smtpTransport: any = this.nodemailer.createTransport({
        //     host: Settings.email_host, // hostname
        //     secureConnection: true, // use SSL
        //     port: Settings.email_port, // port for secure SMTP
        //     auth: {
        //         user: Settings.email_sistema,
        //         pass: Settings.email_sistema_pass
        //     }
        // });

        let smtpTransport = this.nodemailer.createTransport({
            host: Settings.email_host,
            port: 465,
            secure: true,
            auth: {
                user: Settings.email_sistema,
                pass: Settings.email_sistema_pass
            }
        });

        var settings: any = {
            from: Settings.email_sistema,
            to: to,
            subject: subject,
            html: this.saludo(fecha.getHours()) + "<br>" + mensaje + '<br><br><p style="color: red;">Si desea contestar este correo escribir a:<br><a href="#">' + emailContestar + "</a></p>"
        };

        if (!this.isEmpty(nombre_archivo)) {
            nombre_archivo = nombre_archivo
            ruta_archivo = ruta_archivo
            settings.attachments = [{
                filename: nombre_archivo,
                path: ruta_archivo,
                contentType: 'application/' + type.p
            }]

        }
        console.log("va a iniciar el envío del email -------------- ", settings);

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

    //Por Dcoumentar
    async transaccionDecision(status: boolean) {
        var sql = "";

        if (status) { sql = "COMMIT;\n"; }
        else { sql = "ROLLBACK;\n"; }

        const query_0 = knex.raw(sql);
        console.log(query_0.toString());
        const query = await query_0;
        return query;
    }

    /**
        * Descripcion: Funcion generica para ejecutar consultas en raw
        * @param {any} query : el obj del query a ejecutar
        * @returns {obj} objeto segun la respuesta de la ejecucion, en donde segun el campo error se puede identificar si fue satisfactorio o no
    */
    async rawSelectResponse(query: any, raw = false, transaccion = null) {
        return await query.then((resultado: any) => {
            return raw == true ? { error: false, payload: resultado } : { error: false, payload: 'rows' in resultado ? resultado.rows : resultado };
        }).catch((err: any) => {
            if (transaccion) {
                console.log('Voy ha hacer el roolback');
                transaccion.rollback();
            }
            console.log('[rawSelectResponse ERRROR]', err);
            // throw {error:true, payload:err};
            return { error: true, payload: err };
        })
    }

    async rawSelectResponseP(query: any, raw = false, transaccion = null) {
        try {
            const resultado = await query;

            if (raw) {
                return { error: false, payload: resultado };
            } else {
                const payload = 'rows' in resultado ? resultado.rows : resultado;
                if (payload.length === 0) {
                    return { error: true };
                } else {
                    return { error: false, payload };
                }
            }
        } catch (err) {
            if (transaccion) {
                console.log('Voy a hacer el rollback');
                transaccion.rollback();
            }
            console.log('[rawSelectResponseWithEmptyPayload ERROR]', err);
            throw { error: true, payload: err };
        }
    }


    /**
        * Descripcion: Funcion generica para ejecutar consultas en builder
        * @param {any} query : el obj del query a ejecutar
        * @returns {obj} objeto segun la respuesta de la ejecucion, en donde segun el campo error se puede identificar si fue satisfactorio o no
    */
    async builderSelectResponse(query: any, raw = false, transaccion = null, msg = undefined) {
        return await query.then((res: any) => {
            return { error: false, payload: typeof res == 'number' ? res : ('command' in res ? (res.command == 'INSERT' || res.command == 'UPDATE' || res.command == 'DELETE' ? (res.rows.length ? res.rows : res.rowCount) : res.rows) : res) };
        }).catch((err: any) => {
            // console.log('[builderSelectResponse ERRROR]', err);
            if (transaccion) {
                console.log('Voy ha hacer el roolback --------');
                transaccion.rollback();
            }
            throw { error: true, msg: msg, payload: err };
            //return {error:true, payload:err};
        })
    }

    /**
        * Obtiene el store de la petición actual de forma segura.
    */
    getStore(): Map<string, any> | undefined {
        return requestContext.getStore();
    }

    setSValue<T extends keyof IRequestContext>(key: T, value: IRequestContext[T]): void {
        const store = this.getStore();
        if (store)
            store.set(key, value);
    }

    /**
     * Obtiene un valor del contexto.
     */
    getSValue<T extends keyof IRequestContext>(key: T): IRequestContext[T] | undefined {
        const store = this.getStore();
        if (store)
            return store.get(key);
        return undefined;
    }


    setTrx(trx: any) {
        this.setSValue('trx', trx);
    }

    validarDetencionTrx() {
        let trx = this.getSValue('trx');
        // console.log('trx ::::::::::::::...', trx);
        if (trx) {
            console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
            console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
            console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
            console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
            if (!trx.isCompleted())
                trx.rollback();
        }
    }

    setNewToken(token: string) {
        this.setSValue('newToken', token);
    }

    getNewToken() {
        return this.getSValue('newToken');
    }

    validacionErrorLog(obj) {
        if (!obj.err.msg)
            this.registrarLog({ data: obj.err?.payload || obj.err, req: obj.req, archivo: obj.wrap.file, tipo: 'e' });
    }

    getResponse(obj) {
        return { error: true, status: obj.status, msg: obj.err?.msg ? obj.err.msg : (obj.err?.mssg ? obj.err.mssg : 'Se ha presentado un error.') };
    }


    /**
        * Descripcion: Raliza las validaciones respectivas del precio regulado
        * @param {any} obj : {precio_regulado: 21, valor_unitario: 23.5, sw_regulado: '0'}
        * @returns {boolean}
    */
    validacionRegulado(obj) {
        console.log('obj.codigo_producto ::::::::::::::::::::::::::::', obj.codigo_producto);
        console.log('obj.precio_regulado ::::::::::::::::::::::::::::', obj.precio_regulado);
        console.log('obj.valor_unitario ::::::::::::::::::::::::::::', obj.valor_unitario);
        console.log('obj.sw_regulado ::::::::::::::::::::::::::::', obj.sw_regulado);
        obj.precio_regulado = parseFloat(obj.precio_regulado);
        obj.valor_unitario = parseFloat(obj.valor_unitario);
        return (obj.sw_regulado == '1' && obj.precio_regulado <= 1) || (obj.sw_regulado == '0' && obj.precio_regulado > 0) || (obj.precio_regulado > 0 && obj.valor_unitario > obj.precio_regulado);
    }

    validacionesError(obj) {
        this.validacionErrorLog(obj);
        // if(glob.trx && !glob.trx.isCompleted()){
        //     console.log('Tiene transacción ----------------------------------------------');
        //     glob.trx.rollback();
        // }
        this.validarDetencionTrx();
        console.log('err ----------------------------------------------', obj.err.msg);
        console.log(obj.err);
        console.log('err ----------------------------------------------', !obj.err.msg);
        // let status = req.status ? req.status : 500;
        let status = obj.err.status ? obj.err.status : 500;
        let response: any = this.getResponse({ err: obj.err, status });
        if (obj.err && obj.err?.payload) response.payload = obj.err.payload;
        return response;
    }












    async builderSelectResponseTrx(query: any, transaccion = null, msg = undefined) {
        if (transaccion) query.transacting(transaccion);
        return await this.builderSelectResponse(query, true, transaccion, msg);
    }


    async imgageToBase64(route) {
        let spt = route.split('.');
        console.log('imgageToBase64', spt, spt.length);
        let ext = spt[spt.length - 1];
        return `data:image/${ext};base64,${fs.readFileSync(route, 'base64')}`
    }



    /**
        * Descripcion: Se encarga de registrar el log en el archivo
        * @param {any} err : el obj de error ya sea generado por el sistema o por un throw - para guardarlo
        * @param {any} req : el objeto de la request - para obtener la url y la información en ella
        * @param {string} archivo : nombre del archivo en el cual se va a guardar
        * @param {string} tipo : string con el tipo de log que se va a registrar
        * @returns {void}
    */
    registrarLog(obj) {
        obj.tipo = obj.tipo || 'i';
        obj.archivo = obj.archivo || 'general';
        try {
            let config: object = obj.tipo == 'e' ? { level: 'error', filename: `${Settings.logDir}${obj.archivo}.error.log` } : { filename: `${Settings.logDir}${obj.archivo}.info.log` };
            let logConfiguration: object = {
                format: winston.format.combine(
                    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                    winston.format.json(),
                ), transports: [
                    new winston.transports.File(config)
                ]
            };

            const logger = winston.createLogger(logConfiguration);
            // const message: string = `${new Date().getTime()} ${typeof data === 'object' ? JSON.stringify(data) : data}`
            if (obj.data instanceof Error) {
                obj.data = {
                    name: obj.data?.name,
                    message: obj.data?.message,
                    stack: obj.data?.stack,
                    ...obj.data
                };
            }
            let logData: any = {
                data: obj.data,
                request: obj.req ? {
                    url: obj.req.originalUrl,
                    body: obj.req.body,
                    query: obj.req.query,
                    params: obj.req.params
                } : {}
            };
            switch (obj.tipo) {
                case 'e':
                    logger.error(logData);
                    break;
                case 'w':
                    logger.warn(logData);
                    break;
                default:
                    logger.info(logData);
            }
        } catch (err) {
            console.log('err xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', err);
        }
    }


    /**
        * +Descripcion: agrega valores al objecto del response
        * @param {any} obj : el obj original
        * @returns {Object} el objeto con los campos agregados
    */
    p(payload: any) {
        return this.r({ payload })
    }

    /**
        * +Descripcion: agrega valores al objecto del response
        * @param {any} obj : el obj original
        * @returns {Object} el objeto con los campos agregados
    */
    // r(obj: any) {
    //     obj.newToken = glob.newToken;
    //     if (obj && !('error' in obj)) obj.error = false;
    //     return obj;
    // }
    r(obj: any) {
        const newToken = this.getSValue('newToken') || glob.newToken;
        if (newToken) obj.newToken = newToken;
        if (obj && !('error' in obj)) obj.error = false;
        return obj;
    }


    /**
        * +Descripcion: verifica en el valor que llega como parametro se este vacio
        * @param {any} param : el valor a verificar
        * @param {boolean} strict : verifica si es es estricto con los casos de 0 y false;
        * @returns {boolean} dependiendo de las validaciones
    */
    isEmpty(param: any, strict: boolean = true) {
        if (typeof param == 'string')
            param = param.trim();
        return ((param || (param === 0 || param === false || param === '0' || param === '') && !strict) && param !== 'undefined') ? false : true
    }

    /**
        * +Descripcion: verifica que los campos enviados no esten vacios en el objecto
        * @param {Object} data : el obj a verificar (en la mayoria de ocasiones el que llega en el request)
        * @param {any[]} campos : campos del objecto los cuales se van a verificar {op: 'nombre campo', txt: 'nombre del campo o texto', json: true (en caso de que sea true es para indicar que es un objecto y verificar que no este vacio), parent: 'se pasa el nombre del objecto en caso de que la propiedad este dentro de un objeto', val : (function: se envia un funcion en caso de que se requiera hacer una validacion en especiifico)}
        * @returns {string} un string o vacio (no hay ninguno vacio) o con el texto del campo el cual se encuentra vacio
    */

    //Caso normal {op: 'empresaId', txt: 'empresa'},
    //coso funcion  {txt: 'debes ingresar un termino de busqueda valido', val: (row)=> row.terminoBusqueda.length < 3 && (!row.codigo && !row.descripcion && !row.molecula && !row.concentracion)},
    //caso objeto {op: 'clienteSeleccionado', txt: 'cliente', obj: true},
    //Cosa valor obj {op: 'codigoProducto', txt: 'codigo producto', parent: 'clienteSeleccionado'},
    validarCampos(data: any, campos: any[]) {
        let resp = '';
        console.log(campos)
        //Realiza en los campos un recorrido para asi buscar verificar cada uno en el obj
        campos.forEach(item => {
            //en txt la mayoria de ocaciones viene el nombre del campo pero en caso que sea una funcion en txt viene el texto completo
            let text = 'val' in item ? `${item.txt}` : `El campo '${item.txt}' es requerido`;
            //Este caso en que la validacon sea muy especifica entonces se puede enviar en una funcion mediante el campo val
            if ('val' in item) {
                if (item.val(data))
                    resp = text;
            }
            //Esta opcion es para cuando se desee validar si viene un objeto y si viene con datos
            if (item.obj == true) {
                if (!data[item.op] || typeof data[item.op] != 'object')
                    resp = text;
                if (JSON.stringify(data[item.op]) === '{}')
                    resp = text;
            }

            //Esta opcion es para cuando se desee validar si viene un array y si viene con datos
            if (item.array == true) {
                if (!Array.isArray(data[item.op]) || !data[item.op].length)
                    resp = text;
            }
            if (item.numerico == true) {
                if (!this.esNumero(data[item.op]))
                    resp = `El campo '${item.txt}' debe ser numerico`;
            }

            //Como ultima opcion ha dos casos 1. que se desee validar un valor dentro de un objeto (dentro del objeto ppal) en el cual se debe enviar el obj en campo parent
            // 2. el caso normal en que sea un campo dentro del objeto en el cual solo se debe enviar el nombre en el campo opc
            if (item.op && !(item.obj == true)) {
                let value = item.parent ? (data[item.parent] ? data[item.parent][item.op] : null) : data[item.op];
                let str = 'strict' in item ? this.isEmpty(value, item.strict) : this.isEmpty(value);
                if (str)
                    resp = text;
                if (item.min) {
                    if ((data[item.op] + '').length < item.min && str)
                        resp = `El campo '${item.txt}' debe tener al menos ${item.min}`;
                }
            }



        });
        return resp;
    }


    esNumero(inputString) {
        const value = parseFloat(inputString);
        if (typeof value !== 'number') {
            return false;
        } if (!isFinite(value)) {
            return false;
        } if (isNaN(value)) {
            return false;
        }
        // if (value <= 0) {
        //     return false;
        // }
        return true;
    }



    validacionCampos(data: any, campos: any[]) {
        let validacion = this.validarCampos(data, campos)
        if (validacion) throw { msg: validacion }
    }


    validarEsquema(schema: any, data: any) {
        const resultado = schema.safeParse(data);

        if (resultado.success === false) {
            const issues = resultado.error.issues || (resultado.error as any).errors;

            const primerError = issues[0];
            const path = primerError.path.join('.') || 'campo';

            const mensaje = `${path}: ${primerError.message}`;
            throw { msg: mensaje };
        }
        return resultado.data;
    }

    /**
        * Descripcion: Permite guardar un valor en el redos
        * @param {string} key : key para el registro que se va a guardar en redis
        * @param {string} value : value para el registro que se va a guardar en redis
        * @returns {{}any}}
    */
    async setRds(key: string, value: string) {
        //console.log("token: ", token, " usuario_id : ", usuario_id, " tiempo_expiracion : ", tiempo_expiracion);
        try {
            const guardarTokenCache = await this.redis_client.set(key, value);
        } catch (err) {
            return false;
        }
        if (await this.getRds(key))
            return true;
        else
            return false;
    }

    /**
        * Descripcion: Permite obtener un valor en el redos
        * @param {string} key : key para el registro que se va a obtener del redis
        * @returns {{}any} el valor si lo encuentra o vacio sino
    */
    async getRds(key: string) {
        let obj = await this.redis_client.get(key)
            .then((value: any) => {
                return value;
            })
            .catch((err: any) => {
                return '';
            });
        return obj;
    }


    /**
        * Descripcion: veriifica si es un numero
        * @param {string} value : valor a verificar
        * @returns {boolean}
    */
    isInt(value: any) {
        return value != '' && !isNaN(value)
    }


    /**
        * Descripcion: obtener la ultima (api/pedidos/{esta parte})  parte de una ruta
        * @param {string} url : valor a verificar
        * @returns {boolean}
    */
    getRutaFinal(url: string) {
        // se le hace un split por '?' para quitar los parametros en caso de que sea hey
        url = url.split('?')[0];
        let spt = url.split('/');
        //Esto para verifcar que la url no tenga algun id (ej: listar/1), por esp verifica que no sea un numero
        let idx = spt.length - (this.isInt(spt[spt.length - 1]) ? 2 : 1);
        return spt[idx];
    }


    /**
        * Descripcion: obtener la ultima (api/pedidos/{esta parte})  parte de una ruta
        * @param {string} url : valor a verificar
        * @returns {boolean}
    */
    getRuta(url: string) {
        url = url.split('?')[0];
        let spt = url.split('/');
        let str: string = url.replace(`/${Cnts.api}`, '');
        return this.isInt(spt[spt.length - 1]) ? str.replace(`/${spt[spt.length - 1]}`, '') : str;
    }



    ramdom(length: any) {
        let result = '';
        let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let charactersLength = characters.length;
        for (var i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    }


    /**
     * Funcion nativa fetch
     * @param {string} url : url de la petición
     * @param {string} obj.options: json de la peticion
     * @param {string} obj.options: Estados permitidos para cuando no entre en el ok no de error ej: [400]
    */
    async fetch(url, obj) {
        try {
            const response = await fetch(url, obj.options);
            //--------------------------------------
            // ES para que en caso de que no entre  al  response.ok (200 .. 2009 ), se le envie en caso de que estado no haga el throw
            //--------------------------------------
            const esEstadoPermitido = obj.estadosPermitidos && obj.estadosPermitidos.includes(response.status);
            // console.log('response ::::::::::::::::::', response);
            // console.log('obj.estadosPermitidos ::::::::::::::::::', obj.estadosPermitidos);
            // console.log('response.status ::::::::::::::::::', response.status);
            // console.log('esEstadoPermitido ::::::::::::::::::', esEstadoPermitido);
            // console.log('!response.ok ::::::::::::::::::', !response.ok);
            // console.log('!esEstadoPermitido ::::::::::::::::::', !esEstadoPermitido);
            if (!response.ok && !esEstadoPermitido) {
                const errorData = await response.text();
                // console.log('errorData ::::::::::::::::::');
                throw { data: { error: `[fetch] Error ${response.status}: ${errorData}`, url, obj } };
            }
            const textData = await response.text();
            // console.log('textData ::::::::::::::::::', textData);
            const data = JSON.parse(textData);
            return data;

        } catch (error) {
            console.log('error ::::::::::::::::::', error);
            throw { mssg: 'Error al hacer la petición', data: { error, fetch: `[catch-fetch]`, url, obj } };
        }
    }

    /**
        * Descripcion: valida si dentro de un array o un array hay valores repetidos lo cual es determinado mediante la variable que se pas
        * @param {array} data : array el cual se va a evaluar
        * @param {string} fField : solo se usa encaso de que se envie un array de objetos, y sera el nombre del campo mediane el cual se validara
        * @param {string} sField : solo se usa encaso de que se envie un array de objetos, y sera el nombre del segundo campo mediane el cual se validara
        * @returns {boolean}
    */
    validarDuplicadosArray(data: any, fField = null, sField = null) {
        let values = data.map(item => fField ? item[fField]?.trim() + (sField ? '-' + item[sField]?.trim() : '') : item?.trim());
        const uniqueValues = new Set(values);
        return uniqueValues.size < data.length;
    }


    /**
        * Descripcion: valida el resultado de una consulta
        * @param {result} url : obj resultado de la consulta
        * @param {cero} data : string mensaje de errror en caso de que el rowcout sea 0
        * @param {value} data : string|boolean si el campo tiene valor define queq quiere que se retorne el valor de la consulta, true el isx - string valor esoecifico
        * @param {dos} data : string mensaje de error en caso de que el resultado sea mayor que 2  aplica mas que todo para insert ,update y delete
        * @param {array} trx : transaction transaccion en caso de que tenga
        * @returns {response {error: bool, payload: any[]}}
    */
    checkQuery(result: any, cero = null, value = null, dos = null, trx = null) {
        // console.log('checkRawInsert', result);
        if (result.error) {
            if (trx) { if (!trx.isCompleted()) trx.rollback(); }
            throw cero ? { ...result, msg: cero } : result;
        }
        let rowCount = typeof result.payload == 'number' ? result.payload : (Array.isArray(result.payload) ? result.payload.length : result.payload.rows.length);
        let payload = typeof result.payload == 'number' ? result.payload : (Array.isArray(result.payload) ? result.payload : result.payload.rows);
        // console.log('payload', payload);
        if (cero) {
            if (rowCount < 1) {
                if (trx) { trx.rollback(); throw { msg: cero } } else throw { msg: cero };
            }
        }
        if (dos) {
            if (rowCount > 1) {
                if (trx) { trx.rollback(); throw { msg: dos } } else throw { msg: dos };
            }
        }
        return { error: false, payload: value ? (typeof value === 'boolean' ? (value ? (payload.length ? payload[0] : undefined) : payload) : (payload.length ? payload[0][value] : undefined)) : payload };
    }


    /**
        * Descripcion: valida el resultado de una consulta y devuelve solo el resultado
        * @param {result} url : obj resultado de la consulta
        * @param {cero} data : string mensaje de errror en caso de que el rowcout sea 0
        * @param {value} data : string|boolean si el campo tiene valor define queq quiere que se retorne el valor de la consulta, true el isx - string valor esoecifico
        * @param {dos} data : string mensaje de error en caso de que el resultado sea mayor que 2  aplica mas que todo para insert ,update y delete
        * @param {array} trx : transaction transaccion en caso de que tenga
        * @returns {response {error: bool, payload: any[]}}
    */
    async checkQueryAll(result: any, cero = null, value = null, dos = null, trx = null) {
        let resp: any = this.checkQuery(result, cero, value, dos, trx);
        return resp.payload;
    }


    /**
        * Descripcion: valida el resultado de una consulta y devuelve solo el resultado
        * @param {result} url : obj resultado de la consulta
        * @param {cero} data : string mensaje de errror en caso de que el rowcout sea 0
        * @param {value} data : string|boolean si el campo tiene valor define queq quiere que se retorne el valor de la consulta, true el isx - string valor esoecifico
        * @param {dos} data : string mensaje de error en caso de que el resultado sea mayor que 2  aplica mas que todo para insert ,update y delete
        * @param {array} trx : transaction transaccion en caso de que tenga
        * @returns {response {error: bool, payload: any[]}}
    */
    async query(obj) {
        let resp: any = this.checkQuery(obj.result, obj.cero, obj.value, obj.dos, obj.transaccion);
        return resp.payload;
    }






    //FORMAT
    /**
        * +Descripcion: fomatea la consulta con la libreria sql-formatter
        * @param {Object} query : el obj del query a ejecutar
        * @returns {string} un string con la consulta formateada
    */
    sql(query: any) {
        return format(query.toString(), { language: 'postgresql' });
    }


    public dateFrmt1(date: any) {
        return fnsFormat(date, this.format1)
    }

    public dateFrmt2(date: any) {
        return fnsFormat(date, this.format2)
    }

    public dateFrmt3(date: any) {
        return fnsFormat(date, this.format3)
    }

    public dateFrmt4(date: any) {
        return fnsFormat(date, this.format4)
    }

    public dateFrmt5(date: any) {
        return fnsFormat(date, this.format5)
    }

    public dateFrmt6(date: any) {
        return fnsFormat(date, this.format6)
    }

    public dateFrmt7(date: any) {
        return fnsFormat(date, this.format7)
    }


    public frmt2(date: string) {
        return fnsFormat(parseISO(date), this.format2)
    }

    //..............................
    //OBJETOS
    //..............................
    //Valida si key esta dentro de obj
    // pushToObj(obj, key, data){
    //     (obj[key] ||= []).push(data);
    // }

    aObj(obj) {
        return Object.fromEntries(obj.data.map(a => [obj.keyFn(a), a]));
    }

    agruparAObj(config) {
        const { data, keyFn, mapFn } = config;
        return data.reduce((acc, item) => {
            const key = keyFn(item);
            //esto es para ejecutar alguna modificacio en especifico
            const value = mapFn ? mapFn(item) : item;
            (acc[key] ||= []).push(value);
            return acc;
        }, {});

        //PDTA en caso de necesitar enviar información adicional para mapFn esta es la mejor forma
        // ...
        // mapFn: (p) => {
        //     return {
        //         ...p, // Copiamos todo lo del item original
        //         valorAjustado: p.valor * tasaCambio, // Usamos variable externa
        //         editadoPor: usuarioActual
        //     };
        // }
    }

    //..............................
    //OBJETOS
    //..............................


    jsonToCsv(data: any, opts: any) {
        let fileName: string = `${this.ramdom(10)}-${opts.fileName}`;
        try {
            const csv = parse(data, opts);
            fs.writeFileSync(`${Settings.rutaAssets}/documents_generated/generals/${fileName}`, csv);
            return fileName;
        } catch (err) {
            return '';
        }
    }

    public descargarCSV(data: any, opts: any, fileName: string) {
        try {
            const parser = new Parser(opts);
            const csv = parser.parse(data);

            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${fileName}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Error al generar el CSV:', err);
        }
    }


    public getReqReferer(req: Request, slash = true) {
        /*
        Estas son las formas de obtner el origin (desde donde se hace la peticiòn)
        //solo el host ej: 10.90.0.29
        console.log('req.hostname', req.hostname)
        //con puerto
        console.log("req.get('Referrer')", req.get('Referrer'))
        console.log('req.headers.referer', req.headers?.referer)
        console.log("req.headers['referer']", req.headers['referer'])
        console.log("req.get('host')", req.get('host'))
        */
        return `${req.protocol}://${req.hostname}:${Settings.frontendPort}${slash == true ? '/' : ''}`;
    }

    public DOCUMENTO_ID_FARMACIA_APOYO() {
        return {
            docuemnto_id: "801",
        }
    }

    public sumarDiasHabiles(fechaInicial: Date, numeroDias: number) {

        console.log("fechaEntrega >>> ", fechaInicial);


        const formato = 'yyyy/MM/dd';
        const fechaFormatiada = format_date(fechaInicial, formato);

        var fecha = new Date(fechaFormatiada);
        var day_to_holyday = new Date(fechaFormatiada);
        var dias = 0;
        while (numeroDias >= dias) {
            day_to_holyday.setDate(day_to_holyday.getDate() + 1);
            if (!this.hd.isHoliday(day_to_holyday) && !isWeekend(fecha)) {/**el dia en que esta parado cuenta */
                dias++;
            }
            if (numeroDias > dias) { /**dia siguiente */
                fecha.setDate(fecha.getDate() + 1);
            }
        }
        return fecha;
    }

    base64ToPDF(base64String, namePdf) {
        // Decodifica la cadena Base64 a datos binarios
        const pdfBuffer = Buffer.from(base64String, 'base64');
        let name = `${namePdf}_${this.ramdom(5)}_${this.dateFrmt1(new Date())}_DIAN.pdf`
        // Escribe los datos binarios en un archivo PDF
        fs.writeFile(`${Settings.rutaAssets}/documents_generated/generals/${name}`, pdfBuffer, (err) => {
            console.log('name', name);
            if (err) throw { msg: `Error al generarar pdf ${name}` }
        });
        return name;
    }



    // async crearTrx(trxn = null){
    //     let trx = trxn ? trxn : await knex.transaction();
    //     glob.trx = trx;
    //     return trx;
    // }


    async crearTrx(trxn = null) {
        let trx = trxn ? trxn : await knex.transaction();
        this.setTrx(trx);
        return trx;
    }


    // obtenerEstadoAnteriorValido(estadosPedidos, ){
    //     const ESTADOS_VALIDOS = [ESTADOS_PEDIDO.EN_TRANSITO];
    //     const estadoAnteriorPeds = {};
    //     for (const item of estadosPedidos) {
    //         const numero = item.numero_pedido;
    //         if (!estadoAnteriorPeds.hasOwnProperty(numero))
    //             estadoAnteriorPeds[numero] = null;
    //         if (estadoAnteriorPeds[numero] === null && ESTADOS_VALIDOS.includes(item.estado))
    //             estadoAnteriorPeds[numero] = item;
    //     }
    //     return estadoAnteriorPeds;
    // }
    obtenerPrimerEstadoAnteriorValido(obj) {
        const estadoAnteriorPeds = {};
        for (const item of obj.estadosPedidos) {
            const numero = item.numero_pedido;
            if (!estadoAnteriorPeds.hasOwnProperty(numero))
                estadoAnteriorPeds[numero] = null;
            if (estadoAnteriorPeds[numero] === null && obj.estados.includes(item.estado))
                estadoAnteriorPeds[numero] = item;
        }
        if (obj.validar) {
            obj.pedidos.forEach(item => {
                if (estadoAnteriorPeds.hasOwnProperty(`´${item}`)) throw `Pedido ${item} no idneitifcado.`;
                if (estadoAnteriorPeds[item] == null) throw { msg: `El estado anterior del pedido ${item} no idneitifcado.` };
                if (obj.campoValidar) {
                    if (estadoAnteriorPeds[item]?.[obj.campoValidar] == null) throw { msg: `El pedido ${item} no contiene el campo requerido.` };
                }
            });
        }
        return estadoAnteriorPeds;
    }


    generarArrayNumerico(arraySize, startNumber = 1) {
        if (arraySize <= 0) {
            return [];
        }
        return Array.from({ length: arraySize }, (_, i) => {
            return startNumber + i;
        });
    }


    //FACTURACION

    validacionDatosDian(valor: string | number, maxLength = 20) {
        let dato = valor + '';
        if (dato.length > maxLength)
            throw { msg: `tamaño no permitido (${dato.length})` };
        if (!dato)
            throw { msg: `debe tener un valor valido (${dato.length})` };
        // if (typeof dato === 'String')
        //     throw {msg: `tipo valor no  permitido (${typeof dato})`};
        return valor;
    }

    validacionNumeroFactura(dato: any, isInteger = false) {
        if (typeof dato !== 'number' || !Number.isFinite(dato) || (dato % 1 != 0 && isInteger == true))
            throw { msg: `tipo valor no permitido (${typeof dato})` };
        if (dato.toString().length > 20)
            throw { msg: `Tamaño no permitido (${dato.toString().length})` };
        if (!dato || dato < 0)
            throw { msg: `Debe tener un valor valido (${dato.toString().length})` };
        return dato;
    }

    //NUEVO se va a ussar ya que se encontro deciaml.js
    //  redondeoMonetario(valor) {
    //     // Asegurarse de que el valor es numérico
    //     if (isNaN(valor))  throw {msg: `El valor proporcionado no es un número válido. ${valor}`};

    //     // Convertir el valor a string y eliminar ceros no significativos
    //     let valorStr = parseFloat(valor).toString();

    //     // Determinar el número de cifras significativas a partir del valor ingresado
    //     let cifrasSignificativas;
    //     if (valorStr.includes('.')) {
    //         cifrasSignificativas = valorStr.replace('.', '').replace(/^0+/, '').length;
    //     } else {
    //         cifrasSignificativas = valorStr.replace(/^0+/, '').length;
    //     }

    //     // Asegurar que cifrasSignificativas sea al menos 1 para evitar RangeError
    //     cifrasSignificativas = Math.max(1, cifrasSignificativas);

    //     // Obtener una precisión de un dígito adicional para aplicar las reglas de redondeo
    //     valorStr = parseFloat(valor).toPrecision(cifrasSignificativas + 1);
    //     valorStr = parseFloat(valorStr).toString(); // Elimina ceros adicionales

    //     let partes = valorStr.split('.');
    //     let enteros = partes[0];
    //     let decimales = partes[1] || '';

    //     // Índice del último dígito significativo en los decimales
    //     let ultimoDigitoIndex = cifrasSignificativas - enteros.length;
    //     let ultimoDigito = parseInt(decimales[ultimoDigitoIndex - 1] || '0');
    //     let siguienteDigito = parseInt(decimales[ultimoDigitoIndex] || '0');

    //     // Aplicar las reglas de redondeo
    //     let resultado;
    //     if (ultimoDigito < 5) {
    //         resultado = parseFloat(valorStr).toPrecision(cifrasSignificativas);
    //         resultado = parseFloat(resultado);
    //         let resultadoStr = resultado.toString();
    //         if (resultadoStr.includes('.') && resultadoStr.split('.')[1].length > 2) {
    //             // Corta hasta dos decimales sin redondear
    //             resultado = parseFloat(resultadoStr.slice(0, resultadoStr.indexOf('.') + 3));
    //         }
    //     } else if (ultimoDigito > 5) {
    //         resultado = (parseFloat(valorStr) + Math.pow(10, -ultimoDigitoIndex)).toPrecision(cifrasSignificativas);
    //         resultado = parseFloat(resultado);
    //         if (resultado.toString().includes('.') && resultado.toString().split('.')[1].length > 2) {
    //             resultado = parseFloat(resultado.toFixed(2));
    //         }
    //     } else {
    //         // Caso especial: si siguienteDigito es exactamente 5
    //         if (ultimoDigito % 2 === 0) {
    //             resultado = parseFloat(valorStr).toPrecision(cifrasSignificativas);
    //             resultado = parseFloat(resultado);
    //             if (resultado.toString().includes('.') && resultado.toString().split('.')[1].length > 2) {
    //                 resultado = parseFloat(resultado.toFixed(2));
    //             }
    //         } else {
    //             resultado = (parseFloat(valorStr) + Math.pow(10, -ultimoDigitoIndex)).toPrecision(cifrasSignificativas);
    //             resultado = parseFloat(resultado);
    //             let resultadoStr = resultado.toString();
    //             if (resultadoStr.includes('.') && resultadoStr.split('.')[1].length > 2) {
    //                 resultado = parseFloat(resultadoStr.slice(0, resultadoStr.indexOf('.') + 3));
    //             }
    //         }
    //     }
    //     return resultado;
    // }

    codigoDocumentoDian(codigoDocumentoDian) {
        switch (codigoDocumentoDian) {
            case 'CE':
                return 22;
                break;
            case 'NIT':
                return 31;
                break;
            case 'RC':
                return 11;
                break;
            case 'PA':
                return 41;
                break;
            case 'TI':
                return 12;
                break;
            case 'CC':
                return 13;
                break;
        }
    }

    // redondeoDian(valorDecimal) {
    //     // 2 decimales, usando redondeo bancario (el default de muchos sistemas financieros)
    //     // Decimal.ROUND_HALF_EVEN es lo que intentaba hacer tu código con el % 2
    //     return valorDecimal.toDecimalPlaces(2).toFixed(2);
    // }
    redondeoDian(numero) {
        numero += '';
        var punto = numero.indexOf(".");
        var decimales = numero.substr(punto + 1, numero.length);
        var entero = numero.substr(0, punto);
        var digitoSiguienteAlMenSig = parseInt(decimales.substr(3, 1));
        var digitoMenSig = parseInt(decimales.substr(2, 1));
        var redondeo;

        if (isNaN(numero) || punto > 0 && isNaN(decimales)) {
            return "[redondeoDian] Error! no es un numero:" + numero;
        }

        if (punto < 0) {
            return numero;
        }

        if (decimales.length <= 2) {
            return numero;
        }

        if (digitoMenSig >= 0 && digitoMenSig <= 4) {
            redondeo = entero + "." + decimales.substr(0, 2);
        }

        if (digitoMenSig >= 6 && digitoMenSig <= 9) {
            redondeo = entero + "." + (parseInt(decimales.substr(0, 2)) + 1);
        }

        if (digitoMenSig === 5) {
            if (isNaN(digitoSiguienteAlMenSig) || digitoSiguienteAlMenSig === 0 || digitoSiguienteAlMenSig % 2 === 0) {
                redondeo = entero + "." + decimales.substr(0, 2);
            } else if (digitoSiguienteAlMenSig % 2 !== 0) {
                redondeo = entero + "." + (parseInt(decimales.substr(0, 2)) + 1);
            } else {
                redondeo = entero + "." + decimales.substr(0, 2);
            }
        }
        return redondeo;
    }

}

export default Global;
