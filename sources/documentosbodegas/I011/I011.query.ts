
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

    async listarBodegas(parametros:any){
        let query = knex
            .select()
            .from('bodegas')
            .where('empresa_id', parametros.empresaId)
            .andWhere('estado', 1)
            .andWhere('centro_utilidad', parametros.centroUtilidadId)

        // console.log("listarBodegas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async listarEmpresas(){
        var query = knex
            .select()
            .from('empresas')
            .whereIn('empresa_id',['FD','HV','01'] )
            .andWhere('sw_activa','1');

        // console.log("listarEmpresas Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async listarDevoluciones(parametros:any){
        let subquery = knex
            .select('numero_doc_farmacia')
            .from('inv_documento_verificacion')
            .where('empresa_id', parametros.empresa);

        let query = knex
            .select()
            .from('inv_bodegas_movimiento')
            .where('prefijo', 'EDB')
            // .andWhere('empresa_destino', parametros.bodega)
            .andWhere(function () {
                

                if(parametros.bodega == 'EC')
                {
                    this.andWhere('empresa_destino', parametros.bodega)
                    this.orWhere('empresa_destino', '06')
                }
                else{
                    this.andWhere( 'empresa_destino', parametros.bodega)
                }
            })
            .andWhere('empresa_id', parametros.empresa)
            .andWhere('numero', 'not in', subquery)
            .orderBy('numero', 'desc');

        // console.log("listarDevoluciones Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }
}
export default Query;