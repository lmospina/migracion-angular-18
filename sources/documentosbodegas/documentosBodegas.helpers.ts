import documentosBodegasQuery from './documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';


class documentosBodegasHelpers {
    documentosBodegasQuery: documentosBodegasQuery;
    Error: Error;
    redis_client: any;


    constructor() {
    this.documentosBodegasQuery = new documentosBodegasQuery();
        this.Error = new Error();
        this.redis_client = new Redis().redis_client;

    }

    async consultarDocumentosUsuario() {

        var lista_documentos_bodega = this.documentosBodegasQuery.consultarDocumentosUsuario()
        .then(resultado => {
            
            if(resultado.rows.length > 0){
                
              return {error:false, payload:resultado};
            }else{
              throw "Error al obtener la lista de proveedores.";
            }
          })
          .catch(err => {
            return {error:true, payload:err};
          });

          return lista_documentos_bodega;        
    }


}

export default documentosBodegasHelpers;