import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import { sql } from 'sql-formatter';
import { C } from '@angular/cdk/keycodes';
import { Session } from 'protractor';

class Query {
    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Glb = new Global();
    }
    //, tipoBusqueda: string
    async listarContratos(empresaId: string, bodegaId: string, terminoBusqueda: string, tipoBusqueda: number, obj: any) {
        // -"obj >>>>>>>>>>>>>> ", obj);

        let parametros = { 1: empresaId, 2: bodegaId };
        let pagina = obj.page || 1;
        let elementosPorPagina = obj.pageSize;
        let offset = (pagina - 1) * elementosPorPagina;
    
        let terceroId = "";
        let tipoTercero = "";
    
        if (obj.EstadoTerceroId !== '') {
            terceroId = `and "a"."tercero_id"::TEXT ILIKE '%${obj.EstadoTerceroId}%'`;
        }
    
        if (obj.tipoTerceroIdEstado == 'CC' || obj.tipoTerceroIdEstado == 'NIT') {
            tipoTercero = `and "a"."tipo_id_tercero"::TEXT ILIKE '%${obj.tipoTerceroIdEstado}%'`;
        }
    
        let filtroContratos: any = 'true';
    
        if (obj.tipoBusqueda == '0') {
            filtroContratos = `CAST(a.contrato_cliente_id AS TEXT) ILIKE '%${obj.terminoBusqueda}%'`;
        } else if (obj.tipoBusqueda == '1') {
            filtroContratos = `a.descripcion::TEXT ILIKE '%${obj.terminoBusqueda}%'`;
        } else if (obj.tipoBusqueda == '2') {
            filtroContratos = `c.nombre_tercero::TEXT ILIKE '%${obj.terminoBusqueda}%'`;
        }
    
        let generico = "";
        if (obj.buscarGenericos == '1') {
            generico = `and a.contrato_generico = '1'`;
        }
    
        // Consulta para contar el total de registros
        let totalRegistrosSql = `
            select count(*) as total
            from vnts_contratos_clientes a
            left join terceros_clientes b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id and a.empresa_id = b.empresa_id
            left join terceros c on b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id = c.tercero_id and b.empresa_id = c.empresa_id
            where ${filtroContratos}
            ${terceroId}
            ${tipoTercero}
            ${generico}
        `;
        
        let totalRegistros = await knex.raw(totalRegistrosSql, parametros);

        // Comprueba si el offset calculado inicialmente es mayor o igual al total de registros obtenidos
        // Esto asegura que el offset no sea mayor que el número de registros disponibles
        if (totalRegistros.rows[0].total <= offset) {
            // Si el offset es mayor o igual al total de registros, se ajusta a 0 para evitar resultados vacíos
            offset = 0;
        }

        
        let sql = `select
        "a"."contrato_cliente_id" as numero_contrato,
        "a"."empresa_id",
        "a"."descripcion" as "descripcion_contrato",
        TO_CHAR(a.fecha_inicio,'DD-MM-YYYY') as fecha_inicio,
        TO_CHAR(a.fecha_final,'DD-MM-YYYY') as fecha_final,
        a.fecha_inicio as fecha_inicio2,
        a.fecha_final as fecha_final2,
        "a"."tipo_id_tercero" as tipo_documento,
        "a"."tercero_id" as documento,
        "c"."nombre_tercero",
        CASE
            WHEN a.codigo_unidad_negocio IS NULL
            THEN ''
            WHEN a.codigo_unidad_negocio IS NOT NULL
            THEN a.codigo_unidad_negocio
        END as codigo_unidad_negocio,
        CASE
            WHEN d.descripcion IS NULL THEN ''
            WHEN d.descripcion IS NOT NULL THEN d.descripcion
        END as descripcion,
        "a"."contrato_generico",
        "a"."condiciones_cliente",
        "a"."observaciones",
        "a"."tipo_id_vendedor",
        "a"."vendedor_id",
        "e"."nombre" as "vendedor_nombre",
        "a"."saldo",
        "a"."estado",
        "a"."porcentaje_genericos",
        "a"."porcentaje_marcas",
        "a"."porcentajes_insumos",
        "a"."facturar_iva",
        "a"."sw_sincroniza",
        "a"."sw_autorizacion",
        "a"."sw_facturacion_agrupada",
         a.dias_plazo,
         a.valor_contrato as contrato_valor,
         a.usuario_id,
         c.telefono,
         c.direccion,
         c.email,
            CASE
                WHEN a.contrato_generico = '1'
                    THEN 'CONTRATO GENERICO'
                WHEN a.tipo_id_tercero IS NOT NULL
                    THEN a.tipo_id_tercero||'-'||a.tercero_id
                WHEN a.codigo_unidad_negocio IS NOT NULL
                    THEN d.codigo_unidad_negocio||' - '||d.descripcion
            END as contrato_tipo,
           CASE
            WHEN a.contrato_generico = '1'
            THEN '3'
            WHEN a.codigo_unidad_negocio IS NULL AND a.contrato_generico = '0'
            THEN '1'
            WHEN a.codigo_unidad_negocio IS NOT NULL
            THEN '2'
        END as tipo_contrato
    from
        "vnts_contratos_clientes" as "a"
    left join
        "terceros_clientes" as "b"
            on "a"."tipo_id_tercero" = "b"."tipo_id_tercero"
            and "a"."tercero_id" = "b"."tercero_id"
            and "a"."empresa_id" = "b"."empresa_id"
    left join
        "terceros" as "c"
            on "b"."tipo_id_tercero" = "c"."tipo_id_tercero"
            and "b"."tercero_id" = "c"."tercero_id"
            and "b"."empresa_id" = "c"."empresa_id"
    left join
        "unidades_negocio" as "d"
            on "a"."codigo_unidad_negocio" = "d"."codigo_unidad_negocio"
    inner join
        "vnts_vendedores" as "e"
            on "a"."tipo_id_vendedor" = "e"."tipo_id_vendedor"
            and "a"."vendedor_id" = "e"."vendedor_id"
            where ${filtroContratos}
            ${terceroId}
            ${tipoTercero}
            ${generico}
            order by a.contrato_cliente_id desc
            offset ${offset} limit ${elementosPorPagina}
            `; // paginacion: offset ${offset} limit ${elementosPorPagina}
        // NOTA: Si en algun punto el tercero supera la cantidad limite del query (50), entonces NO se mostrara todos los contratos, se debera ampliar el limite 
        let query = knex.raw(sql, parametros);
        console.log("Query de listar_contratos*******************************", this.Glb.sql(query));

        let result = await this.Glb.builderSelectResponse(query)
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);
    }

    async actualizarContrato(obj, trxn = null) {

        let actualizar: any = {
            // tipo_id_tercero: obj.tipo_documento,
            // tercero_id: obj.documento,
            valor_contrato: obj.valor_contrato,
            saldo: obj.valor_contrato,
            dias_plazo: obj.dias_plazo,
            porcentaje_genericos: obj.porcentaje_genericos,
            porcentaje_marcas: obj.porcentaje_marcas,
            porcentajes_insumos: obj.porcentajes_insumos,
            descripcion: obj.descripcion_contrato,
            condiciones_cliente: obj.condiciones_cliente,
            observaciones: obj.observaciones,
            tipo_id_vendedor: obj.tipo_id_vendedor,
            vendedor_id: obj.vendedor_id,
            fecha_inicio: obj.fecha_inicio2,
            fecha_final: obj.fecha_final2,
            fecha_registro: 'now()',
            facturar_iva: obj.facturar_iva,
            sw_sincroniza: obj.sw_sincroniza,
            sw_autorizacion: obj.sw_autorizacion,
        };

        // console.log('actualizar ******************************************', actualizar);

        let query = knex("vnts_contratos_clientes").where("contrato_cliente_id", obj.contrato_cliente_id).update(actualizar);
        // console.log(`query actualizarContrato ::::::::::::::::::::::::`, this.Glb.sql(query));

        if (trxn) query.transacting(trxn);
        let result = await this.Glb.builderSelectResponse(query, true, trxn);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el contrato', null, null, trxn);
    }

    async agregarProducto(obj: any, trxn = null) {
        const producto = obj;
        let sql = `INSERT INTO vnts_contratos_clientes_productos (
            contrato_cliente_id,
            codigo_producto,
            precio_pactado,
            justificacion,
            usuario_id,
            ip
        ) VALUES (
           :1,
           :2,
           :3,
           :4,
           :5,
           :6
        )`

        const query = knex.raw(sql, { 1: producto.contrato_cliente_id, 2: producto.codigo_producto, 3: producto.precio_pactado, 4: producto.justificacion, 5: obj.usuarioId, 6: obj.ip });
        //  console.log("GetDocTemporalTranslado Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'El documento Temporal no existe');
    }

    async modificarEstado(obj: any, trxn = null) {

        let actualizar: any = {
            estado: obj.estado,
        }

        let query = knex("vnts_contratos_clientes").where("contrato_cliente_id", obj.numero_contrato).update(actualizar);
        //console.log("Query actializar Producto_Pactado*******************************", this.Glb.sql(query));
        if (trxn) query.transacting(trxn);
        let result = await this.Glb.builderSelectResponse(query, true, trxn);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado', null, null, trxn);

    }

    async listarVendedor(data) {
        let sql = `
        SELECT
            a.tipo_id_vendedor,
            a.vendedor_id,
            a.nombre as descripcion,
            a.estado
        from
           vnts_vendedores a
        where
            a.estado = '1'
        order by
            a.nombre desc
        `
        const query = knex.raw(sql);
        // console.log("Query de listar_vendedores*******************************", this.Glb.sql(query));

        return this.Glb.rawSelectResponse(query);

    }

    async listadoProductosContrato(data) {

        let parametros = { 1: data }

        let sql = `
        SELECT
            a.contrato_cliente_id,
            a.codigo_producto,
            a.precio_pactado,
            a.justificacion,
            c.costo_ultima_compra,
            c.precio_regulado,
            b.sw_requiereautorizacion_despachospedidos as requiere_autorizacion,
            fc_descripcion_producto(b.codigo_producto) as nombre_producto,
            d.empresa_id
        from
            vnts_contratos_clientes_productos a
            inner join inventarios_productos b on b.codigo_producto = a.codigo_producto
            left join inventarios c on c.codigo_producto = b.codigo_producto
            left join vnts_contratos_clientes d on d.contrato_cliente_id = a.contrato_cliente_id and d.empresa_id = c.empresa_id
        where
            a.contrato_cliente_id = ${data} and d.empresa_id = c.empresa_id
        group by 1,2,3,4,5,6,7,8,9
        order by nombre_producto
        `

        const query = knex.raw(sql, parametros);
        console.log("Query de listar_productos_contrato*******************************", this.Glb.sql(query));

        let result = await this.Glb.builderSelectResponse(query)
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);


    }

    async listarProductosAgregar(obj) {
        let filtrarProductosAgregar = `b.descripcion::TEXT ILIKE '%${obj.filtroBusqueda}%'`;
        let filtrarProductosAgregar1 = `"a"."codigo_producto"::TEXT ILIKE '%${obj.filtroBusqueda1}%'`;
        let filtrarProductosAgregar2 = `c.descripcion::TEXT ILIKE '%${obj.filtroBusqueda2}%'`;
        let filtrarProductosAgregar3 = `d.descripcion::TEXT ILIKE '%${obj.filtroBusqueda3}%'`;

        let filtrarProductosArchivoplano = "";

        if (obj.filtroCodigoArchivoplano !== "") {
            filtrarProductosArchivoplano = ` and "a"."codigo_producto"::TEXT IN (${obj.filtroCodigoArchivoplano.split(',').map(codigo => `'${codigo}'`).join(',')})`;
        }


        let sql = `
            select
                "a"."codigo_producto" as "codigo",
                fc_descripcion_producto(b.codigo_producto) as descripcion,
                "b"."sw_requiereautorizacion_despachospedidos" as "requiere_autorizacion",
                (a.costo_ultima_compra)/((COALESCE(b.porc_iva,
                0)/100)+1) as costo_ultima_compra,
                "a"."precio_regulado",
                "a"."costo"
            from
                "inventarios" as "a"
                inner join "inventarios_productos" as "b"
                    on "a"."codigo_producto" = "b"."codigo_producto"
                inner join "inv_subclases_inventarios" as "c"
                    on "b"."grupo_id" = "c"."grupo_id"
                    and "b"."clase_id" = "c"."clase_id"
                    and "b"."subclase_id" = "c"."subclase_id"
                inner join "inv_clases_inventarios" as "d"
                    on "c"."grupo_id" = "d"."grupo_id"
                    and "c"."clase_id" = "d"."clase_id"
            where
                "a"."empresa_id" = '${obj.empresaId}'
            and
                ${filtrarProductosAgregar}
            and
                ${filtrarProductosAgregar1}
            and
                ${filtrarProductosAgregar2}
            and
                ${filtrarProductosAgregar3}
            ${filtrarProductosArchivoplano}
            and
                "b"."codigo_producto" NOT IN (
                    select
                        a.codigo_producto
                    from
                        vnts_contratos_clientes_productos a
                        inner join inventarios_productos b on b.codigo_producto = a.codigo_producto
                        left join inventarios c on c.codigo_producto = b.codigo_producto
                        left join vnts_contratos_clientes d on d.contrato_cliente_id = a.contrato_cliente_id and d.empresa_id = c.empresa_id
                    where
                        a.contrato_cliente_id = ${obj.contrato_cliente_id}
                        and d.empresa_id = c.empresa_id
                )
            order by "b"."descripcion" asc limit 50
        `;

        const query = knex.raw(sql);
        // console.log("Query de listarProductosAgregar---------------------------", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);
    }

    async listarTercero(obj) {

        let filtroContratos = "";

        if (obj.tipoBusqueda == 'NIT') {
            filtroContratos = `a.tercero_id::TEXT ILIKE '%${obj.terminoBusqueda}%'`;

        } else if (obj.tipoBusqueda == 'CC') {
            filtroContratos = `a.tercero_id::TEXT ILIKE '${obj.terminoBusqueda}'`;

        }

        // let tipo_busqueda = "";

        // if(obj.tipoBusqueda == 'NIT'){
        //     tipo_busqueda = `"a"."tipo_id_tercero" = 'NIT'`;
        // }else if(obj.tipoBusqueda == 'CC'){
        //     tipo_busqueda = `"a"."tipo_id_tercero" = 'CC'`;
        // }

        let sql = `
        select
            "a"."tipo_id_tercero",
            "a"."tercero_id",
            "a"."direccion",
            "a"."telefono",
            "a"."email",
            "a"."nombre_tercero",
            "a"."tipo_bloqueo_id",
            "c"."descripcion" as "bloqueo",
            "g"."pais",
            "f"."departamento",
            "municipio"
        from
            "terceros" as "a"
        inner join
            "terceros_clientes" as "b"
                on "a"."tipo_id_tercero" = "b"."tipo_id_tercero"
                and "a"."tercero_id" = "b"."tercero_id"
        left join
            "inv_tipos_bloqueos" as "c"
                on "a"."tipo_bloqueo_id" = "c"."tipo_bloqueo_id"
        left join
            "tipo_mpios" as "d"
                on "a"."tipo_pais_id" = "d"."tipo_pais_id"
                and "a"."tipo_dpto_id" = "d"."tipo_dpto_id"
                and "a"."tipo_mpio_id" = "d"."tipo_mpio_id"
        left join
            "tipo_dptos" as "f"
                on "d"."tipo_pais_id" = "f"."tipo_pais_id"
                and "d"."tipo_dpto_id" = "f"."tipo_dpto_id"
        left join
            "tipo_pais" as "g"
                on "f"."tipo_pais_id" = "g"."tipo_pais_id"
        where ${filtroContratos}
        and "a"."tipo_id_tercero" = '${obj.tipoBusqueda}'
        and "b"."empresa_id" = '${obj.empresa_id}'
        group by
            "a"."tipo_id_tercero",
            "a"."tercero_id",
            "a"."direccion",
            "a"."telefono",
            "a"."email",
            "a"."nombre_tercero",
            "a"."tipo_bloqueo_id",
            "c"."descripcion",
            "g"."pais",
            "f"."departamento",
            "municipio"
        order by
            "a"."nombre_tercero" asc limit '1'
            `;

        const query = knex.raw(sql);
        // console.log("Query de listarTercero---------------------------", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        // console.log('result >>>>>>>>>>>>>>>', result);

        return this.Glb.checkQueryAll(result, 'Tercero no encontrado.', null, null);
    }

    async verificarEstado(obj) {

        let sql = `
            select * 
            from vnts_contratos_clientes 
            where tercero_id = '${obj.terminoBusqueda}'
            and tipo_id_tercero = '${obj.tipoBusqueda}'
            and estado = '1';
        `;

        const query = knex.raw(sql);
        // console.log("Query verificarEstado---------------------------", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result);
    }

    async unidadNegocioActual(obj) {

        // console.log('obj en query unidadNegocio <<---------------->>',obj);


        let filtro = `"a"."codigo_unidad_negocio" = '${obj.codigo_unidad_negocio}'`;


        let query = `
        select
            "a"."codigo_unidad_negocio",
            upper(a.descripcion) as descripcion,
            "a"."empresa_id"
        from
            "unidades_negocio" as "a"
        where
            "a"."estado" = '1'
        and ${filtro}
        order by
            "codigo_unidad_negocio" asc
        `;

        const sql = knex.raw(query);
        let result = await this.Glb.builderSelectResponse(sql);
        // console.log("Query de unidadNegocio*******************************", this.Glb.sql(sql));
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);
    }


    async unidadNegocio(obj) {

        // console.log('obj en query unidadNegocio <<---------------->>',obj);


        let query = `
        select
            "a"."codigo_unidad_negocio",
            upper(a.descripcion) as descripcion,
            "a"."empresa_id"
        from
            "unidades_negocio" as "a"
        where
            "a"."estado" = '1'
        order by
            "codigo_unidad_negocio" asc
        `;

        const sql = knex.raw(query);
        let result = await this.Glb.builderSelectResponse(sql);
        // console.log("Query de unidadNegocio*******************************", this.Glb.sql(sql));
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);
    }


    async actualizarPrecioPactado(obj, trxn = null) {
        //console.log('obj*********************', obj);

        let actualizar: any = {
            contrato_cliente_id: obj.contrato_cliente_id,
            codigo_producto: obj.codigo_producto,
            precio_pactado: obj.precio_pactado,
            justificacion: obj.justificacion,
            ip: obj.ip,
        };

        //console.log('actualizar ******************************************', actualizar);

        let query = knex("vnts_contratos_clientes_productos").where("contrato_cliente_id", obj.contrato_cliente_id).andWhere("codigo_producto", obj.codigo_producto).update(actualizar);
        //console.log("Query actializar Producto_Pactado*******************************", this.Glb.sql(query));
        if (trxn) query.transacting(trxn);
        let result = await this.Glb.builderSelectResponse(query, true, trxn);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el contrato', null, null, trxn);
    }

    async removeProduct(obj, trxn = null) {
        let remove: any = {
            contrato_cliente_id: obj.contrato_cliente_id,
            codigo_producto: obj.codigo_producto
        };

        let query = knex("vnts_contratos_clientes_productos").where("contrato_cliente_id", obj.contrato_cliente_id).andWhere("codigo_producto", obj.codigo_producto).del();

        if (trxn) query.transacting(trxn);
        let result = await this.Glb.builderSelectResponse(query, true, trxn);
        return this.Glb.checkQueryAll(result, 'Error al borrar el producto', null, null, trxn);
    }

    async removeAllProducts(obj, queryDinamico, trxn = null) {
        let removeAll: any = {
            contrato_cliente_id: obj.contrato_cliente_id,
        };
        let query = knex("vnts_contratos_clientes_productos").where("contrato_cliente_id", obj.contrato_cliente_id).del();

        if (trxn) query.transacting(trxn);
        // console.log("ingresarBodegaMovimientoTmpProducto ----------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, trxn);
        return this.Glb.checkQueryAll(result, 'Error al borrar todos los productos', null, null, trxn);
    }

    async crearContrato(obj, trxn = null) {

        let queryDinamico: Record<string, any> = {
            empresa_id: obj.empresaId,
            descripcion: obj.descripcion_contrato,
            fecha_inicio: obj.fecha_inicio,
            fecha_final: obj.fecha_final,
            condiciones_cliente: obj.condiciones_cliente,
            observaciones: obj.observaciones,
            porcentaje_genericos: obj.porcentaje_genericos,
            porcentaje_marcas: obj.porcentaje_marcas,
            porcentajes_insumos: obj.porcentajes_insumos,
            valor_contrato: obj.valor_contrato,
            saldo: obj.valor_contrato,
            usuario_id: obj.usuarioId,
            tipo_id_vendedor: obj.tipo_id_vendedor,
            vendedor_id: obj.vendedor_id,
            facturar_iva: obj.ivaa,
            sw_sincroniza: obj.sincronizaa,
            sw_autorizacion: obj.autorizacionn,
            estado: obj.estado,
            dias_plazo: obj.dias_plazo,
            fecha_registro: obj.fecha_inicio,
            tipo_id_tercero: obj.tipo_id_tercero,
            tercero_id: obj.tercero_id
        };

        if (obj.TipoContrato == '2') {
            queryDinamico.codigo_unidad_negocio = obj.codigo_unidad_negocio;
        } else if (obj.TipoContrato == '3') {
            queryDinamico.contrato_generico = obj.contrato_generico;
        }

        // console.log('queryDinamico en QUERYYYYYYYY --------------------->>>>>>>', queryDinamico);


        let sql = knex('vnts_contratos_clientes').insert(queryDinamico);

        // console.log("GetDocTemporalTranslado Query ---------------------------------- ", this.Glb.sql(sql));
        if (trxn) sql.transacting(trxn);
        // console.log("ingresarBodegaMovimientoTmpProducto ----------------------------- ", query.toString());
        let result = await this.Glb.builderSelectResponse(sql, true, trxn);
        return this.Glb.checkQueryAll(result, 'Error al insertar el el contrato', null, null, trxn);
    }
}
export default Query;
