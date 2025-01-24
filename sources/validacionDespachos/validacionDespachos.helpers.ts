import ValidacionDespachosQuery from './validacionDespachos.query';
import CiudadesController from './../ciudades/ciudades.controller';
import PlanillasDespachoController from './../planillasDespacho/planillasDespacho.controller';
import TercerosQuery from './../terceros/terceros.query'
import PedFarmaciaQuery from './../pedidosFarmacias/pedidosFarmacias.query'
import PedClienteQuery from './../pedidosCliente/pedidosCliente.query'
import documentosbodegasController from './../documentosbodegas/documentosbodegas.controller'
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';
import GlobalQry from './../global/global.query';
import TercerosQry from './../terceros/terceros.query';
import platillasQry from './../planillasDespacho/planillasDespacho.query';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cnst from '../../lib/Constants'

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class RotulosHelper {
    vdQry: ValidacionDespachosQuery;
    trcQry: TercerosQuery;
    pdfQry: PedFarmaciaQuery;
    pdcQry: PedClienteQuery;
    // bdcQry: bodegasDocumentoQuery;
    Err: Error;
    Glb: Global;

    

    constructor() {
        this.vdQry = new ValidacionDespachosQuery()
        this.trcQry = new TercerosQuery()
        this.pdfQry = new PedFarmaciaQuery()
        this.pdcQry = new PedClienteQuery()
        // this.bdcQry = new bodegasDocumentoQuery()
        this.Err = new Error()
        this.Glb = new Global()
    }


    cdsCtl(): CiudadesController { return new CiudadesController(); }
    vdsCtl(): PlanillasDespachoController { return new PlanillasDespachoController(); }
    bdcCtl(): documentosbodegasController { return new documentosbodegasController(); }
    gblQry(): GlobalQry { return new GlobalQry(); }
    tcrQry(): TercerosQry { return new TercerosQry(); }
    plntQry(): platillasQry { return new platillasQry(); }

    async registroSalidaBodega(args:any){
        let trx = await this.vdQry.knex.transaction()

        let registro_salida_bodega_id
        let registroSalida

        var obj = {
            prefijo: args.prefijo,
            numero: args.numero,
            numeroGuia: args.numeroGuia,
            cantidadCaja: args.tipoEmpaque.cantidadCaja,
            cantidadNevera: args.tipoEmpaque.cantidadNevera,
            cantidadBolsa: args.tipoEmpaque.cantidadBolsa,
            tipoIdtercero: args.tipoIdtercero,
            terceroId: args.terceroId,
            conductor: args.conductor,
            ayudante: args.ayudante,
            placa: args.placa,
            fechaEnvio: args.fechaEnvio,
            tipoPaisId: args.ciudad.pais_id,
            tipoDptoid: args.ciudad.departamento_id,
            tipoMpioId: args.ciudad.id,
            usuarioId: args.usuarioId,
            observacion: args.observacion,
            operarioId: args.operarioId,
            listaAgrupados: args.documentos,
            operario: '',
            registro_salida_bodega_id: ''
        }
        
        let resultado = await this.vdQry.listarOneSalidaDetalle(obj)

        if (resultado.length === 0 || obj.numeroGuia.trim() === "") {
            registroSalida = await this.vdQry.registroSalida(obj, trx)
        } else {
            throw {msg: 'La Guia ya se encuentra registrada'};
        }

        registro_salida_bodega_id = registroSalida

        let result = await this.trcQry.seleccionarOperarioPorUsuarioId(args.usuarioId)

        if (args.documentos.length > 0) {
            obj.operario = result[0].operario_id;
            obj.registro_salida_bodega_id = registro_salida_bodega_id;
            await this.__registroSalidaDetalle(obj, trx)
        }else {

        }
        trx.commit()
    }

    async __registroSalidaDetalle(obj, trx){
        let detalle
        let lengthDatos = obj.length
        let count = 0
        let estadoAc

        while (count <= lengthDatos) {
            detalle = obj.listaAgrupados[count]

            detalle.registro_salida_bodega_id = obj.registro_salida_bodega_id;

            let result = await this.vdQry.registroSalidaDetalle(detalle)

            if (detalle.tipo === '0') {//0-farmacia 1-cliente 2-empresa
                estadoAc = await this.pdfQry.consultarEstadoActualPedidoFarmacia(detalle)
            }else if(detalle.tipo === '1'){
                let numeroPedido = detalle.numero_pedido
                estadoAc = await this.pdcQry.consultarEstadoPedidoEstado(numeroPedido)
            }else{
                estadoAc = true
            }

            if (detalle.tipo === '0') {
                if (estadoAc[0].estado === '3' || estadoAc[0].estado === '2') {
                    detalle.sw_estado = 4;
                    detalle.estado_pedido = 4;
                } else if (estadoAc[0].estado === '9' || estadoAc[0].estado === '8') {    
                    detalle.sw_estado = 5;
                    detalle.estado_pedido = 5;
                } else {
                    if(estadoAc[0].estado === '4' || estadoAc[0].estado === '5'){
                        detalle.sw_estado = estadoAc[0].estado;
                        detalle.estado_pedido = estadoAc[0].estado;
                        return true;
                    }else{
                        throw {status: 403, msg: "El Documento " + detalle.prefijo + "-" + detalle.numero + " se encuentra en estado farmacia: " + estadoAc[0].estado};
                    }
                }
                detalle.sw_despacho = 1;
                let result = await this.pdfQry.actualizarEstadoActualPedidoFarmacia(detalle)
            }else if (detalle.tipo === '1') {
                if (estadoAc[0].estado_pedido === '3' || estadoAc[0].estado_pedido === '2') {
                    detalle.sw_estado = 4;
                    detalle.estado_pedido = 4;
                } else if (estadoAc[0].estado_pedido === '9' || estadoAc[0].estado_pedido === '8') {
                    detalle.sw_estado = 5;
                    detalle.estado_pedido = 5;
                } else {
                    if(estadoAc[0].estado_pedido === '4' || estadoAc[0].estado_pedido === '5'){
                        detalle.sw_estado = estadoAc[0].estado_pedido;
                        detalle.estado_pedido = estadoAc[0].estado_pedido;
                        return true;
                    }else{
                        throw {status: 403, msg: "El Document**o " + detalle.prefijo + "-" + detalle.numero + " se encuentra en estado : " + estadoAc[0].estado_pedido};                
                    }
                }
                detalle.estadoEntrega = 3;
                let result = await this.pdcQry.actualizarEstadoActualPedidoCliente(detalle)
            }else {
                true
            }

            detalle.usuario = obj.usuarioId;

            if (detalle.tipo === '0') {//0-farmacia 1-cliente 2-empresa      
                // obj.that.e_pedidos_farmacias.onNotificarPedidosActualizados({numero_pedido: detalle.numero_pedido});                    
                await this.pdfQry.insertarResponsablesPedidos(detalle.numero_pedido, detalle.sw_estado, obj.operario, detalle.usuario)
            } else if (detalle.tipo === '1') {            
                // obj.that.e_pedidos_clientes.onNotificarPedidosActualizados({numero_pedido: detalle.numero_pedido});
                await this.pdcQry.insertarResponsablesPedidos(detalle.numero_pedido, detalle.sw_estado, obj.operario, detalle.usuario)    
            } else {
                return true;
            }

            count++
            if (count == lengthDatos) {
                return result;
            }
        }
    }

    async validarExistenciaDocumento(obj:any){
        let response = await this.__validarExistenciaMultiplesDocumentos(obj.numero, obj.empresaId, [], [])
        return response
    }
    
    async __validarExistenciaMultiplesDocumentos(documentos, empresa, documentosAprobados, documentosNoAprobados){
        let detalle
        let lengthDatos = documentos.length
        let count = 0
        
        while (count <= lengthDatos) {
            detalle = documentos[count]
            detalle.prefijo = detalle.prefijo.toUpperCase()
            if (detalle.numero == undefined || detalle.numero == '') {
                throw {msg: 'El campo "Numero" es obligatorio'}
            }
            let resultado = await this.vdQry.validarExistenciaDocumento({prefijo: detalle.prefijo, numero: detalle.numero, empresa_id: empresa})
            if (resultado.length > 0) {
                documentosAprobados.push(detalle);
            } else {
                documentosNoAprobados.push(detalle);
            }
            count++
            if (count == lengthDatos) {
                return {documentosNoAprobados: documentosNoAprobados, documentosAprobados: documentosAprobados}
            }
        }
    }
    
    async registrarAprobacion(obj:any){
        var args = obj;
        var totalCajas = 0;
        var totalNeveras = 0;
        var totalBolsas = 0;

        args.detalle.forEach(row=>{
            totalCajas += parseInt(row.cantidadCajas);
            totalNeveras += parseInt(row.cantidadNeveras);
            totalBolsas += parseInt(row.cantidadBolsas);
        });

        args.cantidadTotalCajas = totalCajas;
        args.cantidadTotalNeveras = totalNeveras;
        args.cantidadTotalBolsas = totalBolsas;

        let result = await this.transaccionRegistrarAprobacion(args)

        return result
    }

    async transaccionRegistrarAprobacion(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.vdQry.knex.transaction();
        glob.trx = trx;
        let idPlanilla: any;
        
        let result = await this.vdQry.registrarAprobacion(obj, trx);
        if (result.length > 0) {
            console.log("entra aqui --------------------- ");
            
            idPlanilla = result[0].id_aprobacion_planillas
            await this.__registrarDetalleAprobacion(idPlanilla, obj.detalle, obj.usuarioId, obj, trx)
        }else{
            if(!trxn) trx.rollback();
            throw {msg: 'Fallo al registrar aprobacion'};
        }

        // if(!trxn) trx.rollback();
        if(!trxn) trx.commit();
        return {id_aprobacion_planillas: idPlanilla}
    }

    async __registrarDetalleAprobacion(idPlanilla, documentos, usuario_id, obj, trx){

        console.log("entra en __registrarDetalleAprobacion ------------------------ ");
        
        
        let result = await this.vdQry.registrarDetalleAprobacion(idPlanilla, documentos, obj, trx)
        console.log("result ------------------------ ", result);
        

        documentos.estadoPedido = ''
        documentos.tipo = ''
        
        await this.vdQry.modificarEstadoPedido(documentos, trx)

        await this.vdQry.registraEstadoPedido(documentos, usuario_id, trx)

        return
    }

    async uploadFile(obj:any){
        let trx = await this.vdQry.knex.transaction();
        glob.trx = trx;
        
        let array = []

        if (obj.multiple) {
            obj.nameFile.forEach((item, index) => {
                array.push({
                    idPlantilla: obj.idPlantilla[index], // Usas el índice aquí si aplica
                    path: item,
                    img_base64: obj.archivoBase64File[index] // Usas el índice aquí si aplica
                });
            });

            let result = await this.vdQry.uploadFile(array, trx);
            if (result.length > 0) {
                trx.commit();
                return result
            }else{
                trx.rollback()
                throw {msg: 'Fallo al insertar el archivo cargado'}
            }
        }else{
            array.push({
                idPlantilla: obj.idPlantilla,
                path: obj.nameFile,
                img_base64: obj.archivoBase64File
            })
            let result = await this.vdQry.uploadFile(array, trx);
            if (result.length > 0) {
                trx.commit();
                return result
            }else{
                trx.rollback()
                throw {msg: 'Fallo al insertar el archivo cargado'}
            }
        }
    }

    async listarCentrosUtilidadbodega(obj:any){
        let gblQry:GlobalQry = this.gblQry();

        var parametros = {
            terminoBusqueda: (obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda
        };

        let response = await gblQry.listarCentrosUtilidadbodega(parametros)
        return response
    }

    async listarClientesCiudad(obj:any){
        let trcQry:TercerosQry = this.tcrQry();

        var parametros = {
            empresaId:obj.empresaId, 
            paisId: obj.paisId,
            departamentoId: obj.departamentoId,
            ciudadId: obj.ciudad_id,
            terminoBusqueda:(obj.terminoBusqueda === undefined) ? '' : obj.terminoBusqueda,      
            estado : (!obj.estado) ? '0': obj.estado
        };

        let response = await trcQry.listarClientesCiudad(parametros)
        return response
    }
     

    async documentosDespachosPorCliente(obj:any){
        let plntQry:platillasQry = this.plntQry();
        var parametros = {
            empresa_id: obj.empresaId,
            tipo_id: obj.tipo_id,
            tercero_id: obj.tercero_id.trim(),
            termino_busqueda: (obj.termino_busqueda === undefined) ? '' : obj.termino_busqueda,
            estadoListarValidacionDespachos: (obj.estadoValidarDespachos === undefined) ? 0 : obj.estadoValidarDespachos,
            page: obj.page,
            pageSize: obj.pageSize
        };
        let response = await plntQry.documentosDespachosPorCliente(parametros)
        return response
    }


    async documentosDespachosPorFarmacia(obj:any){
        let plntQry:platillasQry = this.plntQry();
        var parametros = {
            empresa_id: obj.empresaId,
            farmacia_id: obj.farmacia_id,
            centro_utilidad_id: obj.centro_utilidad_id,
            termino_busqueda: (obj.termino_busqueda === undefined) ? '' : obj.termino_busqueda,
            estadoListarValidacionDespachos: (obj.estadoValidarDespachos === undefined) ? 0 : obj.estadoValidarDespachos,
            page: obj.page,
            pageSize: obj.pageSize
        };
        let response = await plntQry.documentosDespachosPorFarmacia(parametros)
        return response
    }

    async eliminarImagen(obj:any, trxn = null){
        let trx = trxn ? trxn : await this.vdQry.knex.transaction();
        glob.trx = trx;
        
        let result = await this.vdQry.eliminarImagen(obj, trx)
        if (result > 0) {
            // const basePath = path.join(cnst.rutaUploadFiles);
            // const filePath = path.join(basePath, obj.imagen);

            // Elimina el archivo del sistema de archivos
            // await fs.unlink(filePath);

            if(!trxn) trx.commit();
        }else{
            if(!trxn) trx.rollback();
            throw {msg: 'Ocurrio un error al eliminar imagen'}
        }

        return
    }

    // async listarImagenes(obj:any){
    //     let result = await this.vdQry.listarImagenes(obj)

    //     for (let img of result) {            
    //         if (!img.img_base64) {
    //             const prefixToRemove = "validacionDespachos/";
    //             if (img.path.startsWith(prefixToRemove)) {
    //                 // Si es así, elimina ese prefijo
    //                 img.path = img.path.replace(prefixToRemove, '');
    //             }

    //             const fullPath = path.join(cnst.rutaUploadFiles, img.path); // Ruta completa a la imagen
    //             const base64Image = await this.convertirImagenABase64(fullPath); // Convierte la imagen
    //             img.img_base64 = base64Image; // Asigna la imagen convertida a la propiedad img_base64
    //         }
    //     }
        
    //     // console.log("result listarImagenes ------------------------- ", result);
    //     return result        
    // }

    async listarImagenes(obj: any) {
        let result = await this.vdQry.listarImagenes(obj);
    
        for (let img of result) {
            // Siempre verifica y ajusta el prefijo del path
            const prefixToRemove = "validacionDespachos/";
            if (img.path.startsWith(prefixToRemove)) {
                // Si es así, elimina ese prefijo
                img.path = img.path.replace(prefixToRemove, '');
            }
    
            const fullPath = path.join(cnst.rutaUploadFiles, img.path); // Ruta completa a la imagen
            
            if (!img.img_base64) {
                // Si no tiene base64, convierte la imagen y asigna el valor
                try {
                    const base64Image = await this.convertirImagenABase64(fullPath);
                    img.img_base64 = base64Image;
                } catch (err) {
                    console.warn(`Error convirtiendo imagen a Base64 para ${fullPath}`);
                    // Si no se puede convertir, deja img_base64 como undefined
                }
            } else {
                // Si ya tiene base64, verifica que el archivo exista en el sistema
                try {
                    await fs.access(fullPath); // Comprueba que el archivo existe
                } catch (err) {
                    console.warn(`Archivo ${fullPath} no encontrado aunque tiene base64 cargado.`);
                }
            }
        }
        
        return result; // Retorna todas las imágenes, con o sin modificaciones
    }
    

    // async convertirImagenABase64(filePath: string): Promise<string> {
    //     try {
    //         // Lee el archivo de la imagen desde el sistema de archivos
    //         const data = await fs.readFile(filePath); // Lee el archivo como un Buffer
    //         const base64Image = data.toString('base64'); // Convierte el buffer a base64
    //         return `data:image/jpeg;base64,${base64Image}`; // Agrega el prefijo y retorna
    //     } catch (err) {
    //         throw {msg: `Error al leer el archivo: ${err}`};
    //     }
    // }

    async convertirImagenABase64(filePath: string): Promise<string> {
        try {
            // Intenta leer el archivo desde la ruta principal
            const data = await fs.readFile(filePath); // Lee el archivo como un Buffer
            const base64Image = data.toString('base64'); // Convierte el buffer a base64
            return `data:image/jpeg;base64,${base64Image}`; // Agrega el prefijo y retorna
        } catch (err) {
            console.warn(`Archivo no encontrado en la ruta principal: ${filePath}, intentando en la ruta de respaldo...`);
    
            // Intenta leer desde la ruta de respaldo
            try {
                const backupPath = path.join(cnst.rutaUploadFilesBackup, path.basename(filePath)); // Construye la ruta de respaldo
                const data = await fs.readFile(backupPath); // Lee el archivo como un Buffer
                const base64Image = data.toString('base64'); // Convierte el buffer a base64
                return `data:image/jpeg;base64,${base64Image}`; // Agrega el prefijo y retorna
            } catch (backupErr) {
                console.error(`Archivo no encontrado ni en la ruta de respaldo: ${backupErr}`);
                // Si no se encuentra en ninguna de las rutas, lanza el error original
                throw { msg: `Error al leer el archivo en ambas rutas. Original: ${err}, Respaldo: ${backupErr}` };
            }
        }
    }
     
}

export default RotulosHelper;
