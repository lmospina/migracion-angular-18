import AutorizacionesQuery from './autorizaciones.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';


class AutorizacionesHelper {
  aQuery: AutorizacionesQuery;
  Error: Error;
  Global: Global;

  constructor() {
    this.aQuery = new AutorizacionesQuery();
    this.Error = new Error();
    this.Global = new Global();
  }

}

export default AutorizacionesHelper;
