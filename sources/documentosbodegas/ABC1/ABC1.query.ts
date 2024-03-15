
import knex from '../../../config/db_connection';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';

class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;


    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }

    async generarMovimientoPrestamoTmp(parametros, transaccion = null) {

        var filtroWhere = '';

        if(parametros.tipoBusqueda == '2'){
            filtroWhere = 'a.codigo_producto';
        }else if(parametros.tipoBusqueda == '0'){
            filtroWhere = 'b.descripcion';
        }else if(parametros.tipoBusqueda == '1'){
            filtroWhere = 'c.descripcion';
        }

        var query = knex.column(
            'a.codigo_producto',
            'a.costo',
            'a.costo_ultima_compra',
            'a.existencia',
            knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion"))
            .select()
            .from("inventarios AS a")
            .innerJoin("inventarios_productos as b", "a.codigo_producto", "b.codigo_producto")
            .innerJoin('inv_subclases_inventarios as c', 'b.subclase_id', 'c.subclase_id')
            .where('a.empresa_id', '=', parametros.empresaId)
            .andWhere(function() {
                //if(codigoBuscar != undefined && codigoBuscar != ''){
                this.where(filtroWhere, 'like', '%'+parametros.filtroBusqueda+'%')
                //}
            })
            .groupBy([
                'a.codigo_producto',
                'a.costo',
                'a.costo_ultima_compra',
                'a.existencia'
            ])
            .orderBy('a.codigo_producto')


        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de generarMovimientoPrestamoTmp ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }

    async listarDocumentosAjustes(obj, transaccion = null)
    {
        var filtroWhere = '';
        var fecha_ini = obj.fechaInicial+' 00:00:00';
        var fecha_fin = obj.fechaFinal+' 23:59:59';

        if (obj.tipoBusqueda == '1') {

            filtroWhere = 'a.descripcion';

            var campos = [
                'd.numeracion',
                'a.subclase_id',
                'c.*',
                'd.prefijo',
                knex.raw('split_part(c.aprobacion, \' \', 1) as aprobacion1'),
                knex.raw('split_part(c.aprobacion, \' \', 2) as aprobacion2'),
                knex.raw('fc_descripcion_producto(c.producto_id) as descripcion')
            ];

            var query = knex.column(campos).select()
                .from('inv_subclases_inventarios as a')
                .innerJoin('inventarios_productos as b', 'a.subclase_id', 'b.subclase_id')
                .innerJoin('inv_bodegas_ajuste_precio as c', 'b.codigo_producto', 'c.producto_id')
                .innerJoin('documentos as d', 'c.documento_id', 'd.documento_id')
                .where(function () {

                    if (obj.filtroBusqueda != '') {
                        this.where(filtroWhere, 'LIKE', '%' + obj.filtroBusqueda + '%')
                            .andWhere('c.fecha', '>=', fecha_ini)
                            .andWhere('c.fecha', '<=', fecha_fin)
                            .andWhere('d.prefijo', '=', obj.prefijo)
                            .andWhere('d.empresa_id', '=', obj.empresaId);
                    } else {
                        this.where('c.fecha', '>=', fecha_ini)
                            .andWhere('c.fecha', '<=', fecha_fin)
                            .andWhere('d.prefijo', '=', obj.prefijo)
                            .andWhere('d.empresa_id', '=', obj.empresaId);
                    }

                }).groupBy([
                    'a.subclase_id',
                    'c.documento_id',
                    'c.producto_id',
                    'c.producto_cantidad',
                    'c.costo_anterior',
                    'c.costo_asignado',
                    'c.total_diferencia',
                    'c.justificacion',
                    'c.aprobacion',
                    'c.fecha',
                    'c.empresa_id',
                    'c.ajuste_precio_id	',
                    'c.url_documento',
                    'c.usuario_id',
                    'd.prefijo',
                    'd.numeracion'
                ])
                .orderBy('c.fecha', 'DESC');
                

        } else {
            if (obj.tipoBusqueda == '2') {
                filtroWhere = 'c.codigo_producto';
            } else if (obj.tipoBusqueda == '0') {
                filtroWhere = 'c.descripcion';
            }


            var campos = [
                'b.numeracion',
                'a.*',
                'b.prefijo',
                knex.raw('split_part(a.aprobacion, \' \', 1) as aprobacion1'),
                knex.raw('split_part(a.aprobacion, \' \', 2) as aprobacion2'),
                knex.raw('fc_descripcion_producto(a.producto_id) as descripcion')
            ];


            var query = knex.column(campos).select()
            .from("inv_bodegas_ajuste_precio as a")
            .innerJoin('documentos as b', 'a.documento_id', 'b.documento_id')
            .innerJoin('inventarios_productos as c', 'a.producto_id', 'c.codigo_producto')
            .innerJoin('inv_subclases_inventarios as d', 'c.subclase_id', 'd.subclase_id')

            .where(function () {
                if (obj.filtroBusqueda !=  '') {
                    this.where(filtroWhere, 'LIKE', '%' + obj.filtroBusqueda + '%')
                    .andWhere('a.fecha', '>=', fecha_ini)
                    .andWhere('a.fecha', '<=', fecha_fin)
                    .andWhere('b.prefijo', '=', obj.prefijo)
                    .andWhere('b.empresa_id', '=', obj.empresaId);

                } else {
                    this.where('a.fecha', '>=', fecha_ini)
                    .andWhere('a.fecha', '<=', fecha_fin)
                    .andWhere('b.prefijo', '=', obj.prefijo)
                    .andWhere('b.empresa_id', '=', obj.empresaId);
                }
            })
            .groupBy([
                'd.subclase_id',
                'a.documento_id',
                'a.producto_id',
                'a.producto_cantidad',
                'a.costo_anterior',
                'a.costo_asignado',
                'a.total_diferencia',
                'a.justificacion',
                'a.aprobacion',
                'a.fecha',
                'a.empresa_id',
                'a.ajuste_precio_id	',
                'a.url_documento',
                'a.usuario_id',
                'b.prefijo',
                'b.numeracion'
            ])
            .orderBy('a.fecha', 'DESC')
        }

        if (transaccion) query.transacting(transaccion);
        console.log("\n\nQuery de listarDocumentosAjustes ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({result, transaccion});
    }


}

export default Query;
