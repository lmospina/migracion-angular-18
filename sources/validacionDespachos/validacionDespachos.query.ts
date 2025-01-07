import knex from '../../config/db_connection'
import Global from '../../global_helpers/global.helpers'
import Sttgs from '../../lib/Settings'
import Cnts from '../../lib/Constants'

class ValidacionDespachosQuery {

    Glb: Global
    knex: any = knex

    constructor() {
        this.Glb = new Global()
    }

    async listarTransportadoras(obj:any){
        let sql = `select
                a.transportadora_id,
                a.descripcion,
                a.placa_vehiculo as placa,
                COALESCE(a.sw_solicitar_guia,
                '') as sw_solicitar_guia,
                a.estado
            from
                inv_transportadoras a
            where
                a.estado=  '1'
                and a.descripcion ilike '%${obj.terminoBusqueda}%'`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query, true)
        // console.log("listarTransportadoras Query ---------------------------------- "/*, query.toString()*/)
        return this.Glb.checkQueryAll(result)
    }

    async listarRegistroEntrada(obj:any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina
        let where = ''

        if (obj.busqueda !== undefined && obj.busqueda.trim() !== "") {
            where = `where numero_guia ilike '%${obj.busqueda}%'
                    or numero ilike '%${obj.busqueda}%'
                    or d.nombre ilike '%${obj.busqueda}%'
                    or c.descripcion ilike '%${obj.busqueda}%'
                    or e.nombre ilike '%${obj.busqueda}%'
                    or b.nombre_tercero ilike '%${obj.busqueda}%'`
        }
        // obj.busqueda 

        let sql = `select
                "a"."prefijo_id",
                "a"."numero",
                "a"."numero_guia",
                "a"."tipo_id_tercero",
                "a"."tercero_id",
                "a"."cantidad_caja",
                "a"."cantidad_nevera",
                "a"."cantidad_bolsa",
                "a"."transportadora_id",
                "a"."usuario_id",
                "a"."observacion",
                "c"."descripcion" as "nombre_transportadora",
                "d"."nombre" as "nombre_usuario",
                "b"."nombre_tercero",
                "a"."registro_entrada_bodega_id",
                "a"."operario_id",
                "e"."nombre" as "nombre_operario",
                to_char("a"."fecha_registro", 'dd-mm-yyyy hh:mm:ss') as fecha_registro
            from
                "inv_registro_entrada_bodega" as "a"
            inner join
                "terceros" as "b"
                    on "b"."tipo_id_tercero" = "a"."tipo_id_tercero"
                    and "b"."tercero_id" = "a"."tercero_id"
            left join
                "inv_transportadoras" as "c"
                    on "c"."transportadora_id" = "a"."transportadora_id"
            inner join
                "system_usuarios" as "d"
                    on "d"."usuario_id" = "a"."usuario_id"
            inner join
                "operarios_bodega" as "e"
                    on "e"."operario_id" = "a"."operario_id"
            ${where}
            order by
                "a"."fecha_registro" desc
            limit ${elementosPorPagina}
            offset ${offset}`
    
        let query =  knex.raw(sql)
        // console.log("listarRegistroEntrada Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    /**
        * Descripcion: Obtiene los tercerlos en lista
        * @return {response {error: bool, payload: any[]}}
    */
    async listarTerceros(parametros: any) {
        var columnas = [
            "tipo_id_tercero",
            "tercero_id",
            "direccion",
            knex.raw("nombre_tercero as descripcion" ),
            "telefono",
            "email"
        ]
    
        var query = knex.select(columnas).
                from('terceros')
                .where(function () {
                    if (parametros.empresaId !== undefined) {
                        this.andWhere('empresa_id', parametros.empresaId)                       
                    }
                })
                
        query.andWhere("nombre_tercero", Cnts.db.LIKE, "%" + parametros.terminoBusqueda + "%")
        query.orWhere("tercero_id", Cnts.db.LIKE, "%" + parametros.terminoBusqueda + "%")


        // console.log("listarTerceros Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }


    async listarPrefijosEspecialEmpresa(obj:any){
        let sql = `select
                distinct ("a"."prefijo"),
                "a"."prefijo" as descripcion,
                "a"."tipo_doc_general_id",
                "a"."texto1",
                "a"."sw_ingreso_automatico_datos"
            from
                "documentos" as "a"
            where
                a.empresa_id in (
                    '03','FD'
                )
            union
            select
                "a"."prefijo",
                "a"."prefijo" as descripcion,
                '' as tipo_doc_general_id,
                "a"."texto1",
                "a"."sw_ingreso_automatico_datos"
            from
                "prefijos_especiales" as "a"`

        let query =  knex.raw(sql)
        // console.log("listarPrefijosEspecialEmpresa Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.builderSelectResponse(query ,true)
        return this.Glb.checkQueryAll(result)
    }


    async registroEntrada(obj: any, transaccion = null){
        var query = knex("inv_registro_entrada_bodega").
            insert(
                {
                    "prefijo_id": obj.prefijo,
                    "numero": obj.numero,
                    "numero_guia": obj.numeroGuia,
                    "tipo_id_tercero": obj.tipoIdtercero,
                    "tercero_id": obj.terceroId,
                    "cantidad_caja": obj.tipoEmpaque.cantidadCaja,
                    "cantidad_nevera": obj.tipoEmpaque.cantidadNevera,
                    "cantidad_bolsa": obj.tipoEmpaque.cantidadBolsa,
                    "transportadora_id ": obj.transportadoraId,
                    "usuario_id": obj.usuarioId,
                    "fecha_registro": 'now()',
                    "observacion": obj.observacion,
                    "operario_id": obj.operario_id
                })
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("registroEntrada Query ---------------------------------- "/*, query.toString()*/)
        return this.Glb.checkQueryAll(result)
    }


    async modificarRegistroEntradaBodega(obj: any, transaccion = null){
        var query = knex("inv_registro_entrada_bodega").
            where('registro_entrada_bodega_id', obj.registro_entrada_bodega_id).
            update(
                {
                    "prefijo_id": obj.prefijo,
                    "numero": obj.numero,
                    "numero_guia": obj.numeroGuia,
                    "tipo_id_tercero": obj.tipoIdtercero,
                    "tercero_id": obj.terceroId,
                    "cantidad_caja": obj.tipoEmpaque.cantidadCaja,
                    "cantidad_nevera": obj.tipoEmpaque.cantidadNevera,
                    "cantidad_bolsa": obj.tipoEmpaque.cantidadBolsa,
                    "transportadora_id ": obj.transportadoraId,
                    "observacion": obj.observacion,
                    "operario_id": obj.operario_id
                })
        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("modificarRegistroEntradaBodega Query ---------------------------------- "/*, query.toString()*/)
        return this.Glb.checkQueryAll(result)
    }
    

    async listarRegistroSalida(obj:any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina
        let where = ''

        if (obj.busqueda !== undefined && obj.busqueda.trim() !== "") {
            where = `where numero_guia ilike '%${obj.busqueda}%'
                    or numero ilike '%${obj.busqueda}%'
                    or d.nombre ilike '%${obj.busqueda}%'
                    or c.descripcion ilike '%${obj.busqueda}%'
                    or e.nombre ilike '%${obj.busqueda}%'
                    or b.nombre_tercero ilike '%${obj.busqueda}%'`
        }

        let sql = `select
                "a"."prefijo_id",
                "a"."numero",
                "a"."numero_guia",
                "a"."tipo_id_tercero",
                "a"."tercero_id",
                "a"."tipo_pais_id",
                "a"."tipo_dpto_id",
                "a"."tipo_mpio_id",
                "a"."cantidad_caja",
                "a"."cantidad_nevera",
                "a"."cantidad_bolsa",
                "a"."placa",
                "a"."conductor",
                "a"."ayudante",
                to_char(a.fecha_envio,
                    'YYYY-FMMM-FMDD') as fecha_envio,
                to_char(a.fecha_envio,
                    'HH12:MI AM') as hora_envio, 
                to_char(a.fecha_envio,
                    'YYYY-MM-DD HH24:MI:SS') as fecha_envio2,
                (select
                    count(*)
                from
                    inv_registro_salida_bodega_detalle
                where
                    planilla_id::text = a.numero_guia ) as guia_multiple,
                "f"."municipio",
                "a"."usuario_id",
                "a"."observacion",
                "d"."nombre" as "nombre_usuario",
                "b"."nombre_tercero",
                "a"."registro_salida_bodega_id",
                "a"."operario_id",
                "e"."nombre" as "nombre_operario",
                "g"."nombre" as "nombre_ayudante",
                "h"."nombre" as "nombre_conductor",
                to_char("a"."fecha_registro", 'dd-mm-yyyy hh:mm:ss') as fecha_registro
            from
                "inv_registro_salida_bodega" as "a"
            left join
                "terceros" as "b"
                    on "b"."tipo_id_tercero" = "a"."tipo_id_tercero"
                    and "b"."tercero_id" = "a"."tercero_id"
            inner join
                "system_usuarios" as "d"
                    on "d"."usuario_id" = "a"."usuario_id"
            inner join
                "operarios_bodega" as "g"
                    on "g"."operario_id" = "a"."ayudante"
            inner join
                "operarios_bodega" as "h"
                    on "h"."operario_id" = "a"."conductor"
            inner join
                "operarios_bodega" as "e"
                    on "e"."operario_id" = "a"."operario_id"
            left join
                "tipo_mpios" as "f"
                    on "f"."tipo_pais_id" = "a"."tipo_pais_id"
                    and "f"."tipo_dpto_id" = "a"."tipo_dpto_id"
                    and "f"."tipo_mpio_id" = "a"."tipo_mpio_id"
            ${where}
            order by
                "a"."fecha_registro" desc
            limit ${elementosPorPagina}
            offset ${offset}`

        let query =  knex.raw(sql)
        // console.log("listarRegistroSalida Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    async listarOneSalidaDetalle(obj){
        var column = ["a.registro_salida_bodega_id"]
        var query = knex.column(column)
                .select()
                .from('inv_registro_salida_bodega as a')
                .where(function () {
                    this.andWhere("a.numero_guia", obj.numeroGuia)
                    this.andWhere(knex.raw("a.numero_guia not in ('100')"))
                })

        // console.log("listarOneSalidaDetalle Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    async registroSalida(obj: any, transaccion = null ){
        var query = knex("inv_registro_salida_bodega").
            insert(
                    {
                        "prefijo_id": obj.prefijo,
                        "numero": obj.numero,
                        "numero_guia": obj.numeroGuia,
                        "tipo_id_tercero": obj.tipoIdtercero,
                        "tercero_id": obj.terceroId,
                        "cantidad_caja": obj.cantidadCaja,
                        "cantidad_nevera": obj.cantidadNevera,
                        "cantidad_bolsa": obj.cantidadBolsa,
                        "tipo_pais_id": obj.tipoPaisId,
                        "tipo_dpto_id": obj.tipoDptoid,
                        "tipo_mpio_id": obj.tipoMpioId,
                        "placa": obj.placa,
                        "conductor": obj.conductor,
                        "ayudante": obj.ayudante,
                        "usuario_id": obj.usuarioId,
                        "fecha_envio": obj.fechaEnvio,
                        "fecha_registro": 'now()',
                        "observacion": obj.observacion,
                        "operario_id": obj.operarioId
                    }).returning('registro_salida_bodega_id')

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("registroSalida Query ---------------------------------- "/*, query.toString()*/)
        return this.Glb.checkQueryAll(result)
    }

    async registroSalidaDetalle(obj: any, transaccion = null ){
        var query = knex("inv_registro_salida_bodega_detalle").
        insert(
                {
                    "prefijo_id": obj.prefijo,
                    "numero": obj.numero,
                    "tipo": obj.tipo,
                    "id": obj.id,
                    "planilla_id": obj.planilla_id,
                    "empresa_id": obj.empresa_id,
                    "fecha_registro": 'now()',
                    "registro_salida_bodega_id": obj.registro_salida_bodega_id
                })

        if (transaccion)
            query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("registroSalidaDetalle Query ---------------------------------- "/*, query.toString()*/)
        return this.Glb.checkQueryAll(result)
    }

    async listarEmpresas(empresaNombre:String){
        var column = [
            "empresa_id",
            "razon_social as descripcion"  
        ]
    
        var query = knex.column(column)
            .select()
            .from('empresas')
            .where(knex.raw("razon_social :: varchar"), Cnts.db.LIKE, "%" + empresaNombre + "%")

        // console.log("listarOneSalidaDetalle Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    async listarDespachosAprobados(obj:any){
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina = obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina

        // to_char(fecha_registro, 'dd-mm-yyyy hh:mm:ss') as fecha_registro
        var columnas = [
            knex.raw("distinct on (todo.fecha_registro, todo.id_aprobacion_planillas,todo.observacion, todo.empresa_id,todo.razon_social,\
                    todo.nombre, todo.sw_otras_salidas, todo.cantidad_cajas, todo.cantidad_neveras, todo.cantidad_bolsas) todo.fecha_registro"),
            "todo.fecha_registro1",
            "todo.id_aprobacion_planillas",
            "todo.observacion",
            "todo.empresa_id",
            "todo.razon_social",
            "todo.nombre",
            "todo.sw_otras_salidas",
            "todo.cantidad_cajas",
            "todo.cantidad_neveras",
            "todo.cantidad_bolsas",
            "todo.prefijo",
            "todo.numero"
        ]
    
        var columnas_subquery = [
            knex.raw("distinct on (fecha_registro, a.id_aprobacion_planillas, observacion, b.empresa_id, b.razon_social, c.nombre, a.sw_otras_salidas,\
                        a.cantidad_cajas, a.cantidad_neveras, a.cantidad_bolsas) fecha_registro"),
            "to_char(fecha_registro, 'dd-mm-yyyy hh:mm:ss') as fecha_registro1",
            "a.id_aprobacion_planillas",
            "observacion",
            "b.empresa_id",
            "b.razon_social",
            "c.nombre",
            "a.sw_otras_salidas",
            "a.cantidad_cajas",
            "a.cantidad_neveras",
            "a.cantidad_bolsas"
        ]
    
        var subQuery = knex.select(knex.raw(columnas_subquery + ", d.prefijo,d.numero"))
                .from('aprobacion_despacho_planillas as a')
                .innerJoin("empresas as b", "b.empresa_id", "a.empresa_id")
                .innerJoin("system_usuarios as c", "c.usuario_id", "a.usuario_id")
                .innerJoin("aprobacion_despacho_planillas_d as d", "d.id_aprobacion_planillas", "a.id_aprobacion_planillas")
                .where(function () {
                    if (obj.prefijo){
                        this.andWhere(knex.raw("d.prefijo :: varchar " + Cnts.db.LIKE + "'%" + obj.prefijo + "%'"))
                    }else if (obj.numero){
                        this.andWhere(knex.raw("d.numero  :: varchar " + Cnts.db.LIKE + "'%" + obj.numero + "%'"))
                    }
                })
                // .union(function () {
                //     this.select(knex.raw(columnas_subquery + ", a.prefijo,a.numero"))
                //             .from('aprobacion_despacho_planillas as a')
                //             .innerJoin("empresas as b", "b.empresa_id", "a.empresa_id")
                //             .innerJoin("system_usuarios as c", "c.usuario_id", "a.usuario_id")
                //             .leftJoin("aprobacion_despacho_planillas_d as d", "d.id_aprobacion_planillas", "a.id_aprobacion_planillas")
                //             .where(function () {
                //                 if (obj.prefijo){
                //                     this.andWhere(knex.raw("a.prefijo :: varchar " + Cnts.db.LIKE + "'%" + obj.prefijo + "%'"))
                //                 }else if (obj.numero){
                //                     this.andWhere(knex.raw("a.numero  :: varchar " + Cnts.db.LIKE + "'%" + obj.numero + "%'"))
                //                 }
                //             })
                // })
    
        var query = knex.select(columnas)
                .from(knex.raw("( " + subQuery + " ) as todo"))
                .where(function () {
                    if (!obj.registroUnico) {
                        this.andWhere(knex.raw("todo.fecha_registro between '" + obj.fechaInicial + " 00:00:00' and '" + obj.fechaFinal + " 23:59:00'"))
                    } else {
                        this.andWhere('todo.id_aprobacion_planillas', obj.idPlantilla)
                    }
    
                })
        query.limit(elementosPorPagina).
        offset(offset).orderBy("fecha_registro", "desc")

        // console.log("listarDespachosAprobados Query ---------------------------------- ", query.toString())
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    async validarExistenciaDocumento(obj:any ){
        var sql = "SELECT b.numero, b.prefijo, a.empresa_id \
               FROM aprobacion_despacho_planillas as a\
               INNER JOIN aprobacion_despacho_planillas_d as b \
               ON a.id_aprobacion_planillas = b.id_aprobacion_planillas\
               WHERE b.prefijo = :1\
               AND b.numero = :2 AND a.empresa_id = :3"

        let query =  knex.raw(sql, {1: obj.prefijo, 2: obj.numero, 3: obj.empresa_id})
        // console.log("listarRegistroSalida Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    async listarImagenes(obj:any){
        var column = [
            "id",
            "id_aprobacion",
            "path",
            "img_base64"
        ]
    
        var query = knex.column(column)
            .select()
            .from('aprobacion_despacho_planillas_imagenes')
            .where("id_aprobacion", obj.id_aprobacion)

        // console.log("listarImagenes Query ---------------------------------- "/*, query.toString()*/)
        let result = await this.Glb.rawSelectResponse(query)
        return this.Glb.checkQueryAll(result)
    }

    async registrarAprobacion(obj, transaccion = null){

        let sw_otras_salidas = ''
        if (obj.selectSalida) {
            sw_otras_salidas = '1'
        }else if (!obj.selectSalida){
            sw_otras_salidas = '0'
        }

        let sql = "INSERT INTO aprobacion_despacho_planillas (empresa_id, observacion, fecha_registro, cantidad_cajas, cantidad_neveras, cantidad_bolsas, usuario_id, sw_otras_salidas) \
                        VALUES ( :1, :2,  NOW(), :3, :4, :5, :6, :7) returning id_aprobacion_planillas"

        let query = knex.raw(sql, {1: obj.empresaId, 2: obj.observacion, 3: obj.cantidadTotalCajas, 4: obj.cantidadTotalNeveras, 5: obj.cantidadTotalBolsas, 6: obj.usuarioId, 7: sw_otras_salidas})
        if (transaccion) 
            query.transacting(transaccion)
        // console.log("registrarAprobacion Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la aprobacion.', null, null, transaccion)
    }

    async registrarDetalleAprobacion(idPlanilla, obj, cabecera, transaccion = null){

        let sw_otras_salidas = ''
        if (obj.selectSalida) {
            sw_otras_salidas = '1'
        }else if (!obj.selectSalida){
            sw_otras_salidas = '0'
        }
        
        let query = knex('aprobacion_despacho_planillas_d').returning('id_aprobacion_planillas').insert(obj.map(documentos =>{
            return {
                id_aprobacion_planillas: idPlanilla,
                prefijo: documentos.prefijo,
                numero: documentos.numero,
                cantidad_cajas: parseInt(documentos.cantidadCajas),
                cantidad_neveras: parseInt(documentos.cantidadNeveras),
                cantidad_bolsas: parseInt(documentos.cantidadBolsas),
                sw_otras_salidas: sw_otras_salidas,
            }
        }))
        if (transaccion) 
            query.transacting(transaccion)
        // console.log("registrarDetalleAprobacion Query ---------------------------------- ", query.toString())
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el detalle de la aprobacion.', null, null, transaccion)
    }

    async modificarEstadoPedido(documentos, transaccion = null){
        let query: any
        let estado = 3
    
        if (documentos.estadoPedido === '8') {
            estado = 9
        }
    
        if (documentos.tipo === '0') {
            // query = knex('solicitud_productos_a_bodega_principal')
            //         .where('solicitud_prod_a_bod_ppal_id', documento.numeroPedido)
            //         .update({
            //             estado: estado
            //         })
            query = knex('solicitud_productos_a_bodega_principal')
                .where(knex.raw(`(solicitud_prod_a_bod_ppal_id) in (${documentos.map(doc => `('${doc.numeroPedido}')`).join(',')})`))
                .update({
                    estado: estado
                })

            if (transaccion)
                query.transacting(transaccion)
            let result = await this.Glb.builderSelectResponse(query, true, transaccion)
            return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar el estado pedido.', null, null, transaccion)
        } else if (documentos.tipo === '1') {
            // query = knex('ventas_ordenes_pedidos')
            //         .where('empresa_id', documentos.empresaId)
            //         .andWhere('pedido_cliente_id', documentos.numeroPedido)
            //         .update({
            //             estado_pedido: estado
            //         })
            query = knex('ventas_ordenes_pedidos')
                .where(knex.raw(`(empresa_id, pedido_cliente_id) in (${documentos.map(doc => `('${doc.empre}', '${doc.numeroPedido}')`).join(',')})`))
                .update({
                    estado_pedido: estado
                })
                
            if (transaccion)
                query.transacting(transaccion)
            let result = await this.Glb.builderSelectResponse(query, true, transaccion)
            return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar el estado pedido.', null, null, transaccion)
        } else {
            return []            
        }
    }

    async registraEstadoPedido(documentos, usuarioId, transaccion = null){
        var query: any
        var estado = 3
    
        if (documentos.estadoPedido === '8') {
            estado = 9
        }
        // var resp = knex.raw(`(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuario_id} LIMIT 1)`)

        if (documentos.tipo === '0') {
            // query = knex('solicitud_productos_a_bodega_principal_estado')
            //         .where('solicitud_prod_a_bod_ppal_id', documento.numeroPedido)
            //         .insert({solicitud_prod_a_bod_ppal_id: documento.numeroPedido, responsable_id: resp, fecha: 'NOW()', estado: estado,
            //             usuario_id: usuario_id, sw_terminado: '1'
            //         })
            query = knex('solicitud_productos_a_bodega_principal_estado')
                .insert(documentos.map(doc => {
                    return {
                        solicitud_prod_a_bod_ppal_id: doc.numeroPedido,
                        responsable_id: '(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuario_id} LIMIT 1)', 
                        fecha: 'NOW()',
                        estado: estado,
                        usuario_id: usuarioId,
                        sw_terminado: '1'
                    }
                }))
            if (transaccion) 
                query.transacting(transaccion)
                // console.log("registrarDetalleAprobacion Query ---------------------------------- ", query.toString())
            let result = await this.Glb.builderSelectResponse(query, true, transaccion)
            return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el estado pedido.', null, null, transaccion)
        } else if (documentos.tipo === '1') {
            // query = knex('ventas_ordenes_pedidos_estado')
            //         .insert({pedido_cliente_id: documento.numeroPedido, responsable_id: resp, fecha: 'NOW()', estado: estado,
            //             usuario_id: usuario_id, sw_terminado: '1'
            //         })
            query = knex('ventas_ordenes_pedidos_estado')
            .insert(documentos.map(doc => {
                return {
                    pedido_cliente_id: doc.numeroPedido,
                    responsable_id: '(SELECT operario_id FROM operarios_bodega WHERE usuario_id = ${usuario_id} LIMIT 1)', 
                    fecha: 'NOW()',
                    estado: estado,
                    usuario_id: usuarioId,
                    sw_terminado: '1'
                }
            }))
            if (transaccion) 
                query.transacting(transaccion)
                // console.log("registrarDetalleAprobacion Query ---------------------------------- ", query.toString())
            let result = await this.Glb.builderSelectResponse(query, true, transaccion)
            return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el estado pedido.', null, null, transaccion)    
        } else {
            return []
        }
    }

    async uploadFile(obj:any, transaccion = null){
        let query = knex("aprobacion_despacho_planillas_imagenes").returning("id").insert(obj.map(imagen => {
            return{
                id_aprobacion: imagen.idPlantilla,
                path: imagen.path,
                img_base64: imagen.img_base64
            }
        }))
        if (transaccion) 
                query.transacting(transaccion)
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        // console.log("uploadFile Query ---------------------------------- "/*, query.toString()*/)
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar la imagen cargada.', null, null, transaccion)
    }

    async listarDocumentosOtrasSalidas(obj){
        const fecha = await this.Glb.rangoFechaValidacionDespachos()

        var sql = `SELECT DISTINCT ON  (b.prefijo) b.numero, b.prefijo as descripcion, a.observacion, false as check FROM
                aprobacion_despacho_planillas AS a 
                inner join aprobacion_despacho_planillas_d as b on a.id_aprobacion_planillas = b.id_aprobacion_planillas
                WHERE b.sw_otras_salidas = '1'
                 AND a.fecha_registro >= :2
                 
                 
                 AND (b.prefijo ${Cnts.db.LIKE} :1 OR b.numero::VARCHAR ${Cnts.db.LIKE} :1)`;

        const query = knex.raw(sql, { 1: "%" + obj.terminoBusqueda + "%", 2: fecha })
        // console.log("listarDocumentosOtrasSalidas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async listarNumeroPrefijoOtrasSalidas(obj){
        var columnas = [
            knex.raw(" '2' as tipo"),
            "a.numero",
            "a.prefijo",
            "b.observacion",
            "b.empresa_id",
            "a.cantidad_cajas",
            "a.cantidad_neveras",
            "a.cantidad_bolsas"
        ];
    
    
        var query = knex.select(columnas)
            .from("aprobacion_despacho_planillas_d as a")
            .innerJoin("aprobacion_despacho_planillas as b", "b.id_aprobacion_planillas", "a.id_aprobacion_planillas")
            .where("a.prefijo", obj.prefijo)
            .andWhere(knex.raw("a.numero NOT IN( SELECT numero FROM inv_planillas_detalle_empresas WHERE prefijo ='" + obj.prefijo + "')"))
            .andWhere(knex.raw("a.numero :: varchar " + Cnts.db.LIKE + "'%" + obj.terminoBusqueda + "%'"))
            .orderBy('a.numero', 'desc');

        // console.log("listarNumeroPrefijoOtrasSalidas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async eliminarImagen(obj:any, transaccion = null){
        let query = knex("aprobacion_despacho_planillas_imagenes").
            del().
            where("id", obj.id)

        if (transaccion) 
            query.transacting(transaccion)
        console.log("eliminarImagen Query ---------------------------------- ", this.Glb.sql(query))
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar imagen.', null, null, transaccion)
    }
}

export default ValidacionDespachosQuery
