import ProductosQuery from './productos.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';


class ProductosHelper {
    pQuery: ProductosQuery;
    Error: Error;
    redis_client:any;
    token_expiration:any;
    clave_temporal_expiracion:any;
    ttl:any;
    Global: any;

    constructor() {
        this.pQuery = new ProductosQuery();
        this.Error = new Error();
        this.Global = new Global();
    }





}

export default ProductosHelper;
