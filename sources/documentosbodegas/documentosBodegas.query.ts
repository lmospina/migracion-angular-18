import knex from '../../config/db_connection';

class Query {

    constructor() {

    }


    async consultarDocumentosUsuario() {

        var obj = {
            usuario_id: '1350',
            centro_utilidad: '1 ',
            bodega: '03'
        }

        var sql = ` select
        d.inv_tipo_movimiento as tipo_movimiento,
        b.bodegas_doc_id,
        b.empresa_id,
        b.centro_utilidad,
        b.bodega,
        c.tipo_doc_general_id as tipo_doc_bodega_id,
        d.descripcion as tipo_clase_documento,
        c.prefijo,
        c.descripcion
    from
        inv_bodegas_userpermisos a
    inner join
        inv_bodegas_documentos b
            on a.documento_id = b.documento_id
            and b.empresa_id = a.empresa_id
            and a.centro_utilidad = b.centro_utilidad
            and a.bodega = b.bodega
    inner join
        documentos c
            on b.documento_id = c.documento_id
            and b.empresa_id = c.empresa_id
    inner join
        tipos_doc_generales d
            on c.tipo_doc_general_id = d.tipo_doc_general_id
    where
        a.usuario_id = :1
        and a.centro_utilidad = :2
        and a.bodega= :3
    order by
        tipo_movimiento,
        tipo_doc_bodega_id`;


        const query_0 = knex.raw(sql, {1: obj.usuario_id, 2: obj.centro_utilidad, 3: obj.bodega });
        console.log("consulta en consultarDocumentosUsuario -->>>> ---->>>>", query_0.toString());
        const query = await query_0;
        return query;
        
    }
}

export default Query;
