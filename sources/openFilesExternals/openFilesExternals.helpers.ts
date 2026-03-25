import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';
import FacturacionDespachosHlp from './../facturacionDespachos/facturacionDespachos.helpers';
import GlobalQry from './../global/global.query';
import Settings from 'lib/Settings';

// import { glob } from '../../global_helpers/glob'

class openFilesExternalsHelper {
  Error: Error;
  Global: Global;
  readonly MOD_DOCS_BODEGAS = 40;

  constructor() {
    this.Error = new Error();
    this.Global = new Global();
  }

  async getUrlExternalFiles (obj)
  {

    console.log(`obj >>>>>>>>>>>>>>>>>> `, obj);
    console.log(`obj.host >>>>>>>>>>>>>>>>>> `, obj.host);
    console.log(`obj.carpeta >>>>>>>>>>>>>>>>>> `, obj.carpeta);
    console.log(`obj.filename >>>>>>>>>>>>>>>>>> `, obj.filename);
    
    return `http://${obj.host}/api/documents/files/${obj.carpeta}/${obj.filename}`
  }


}

export default openFilesExternalsHelper;
