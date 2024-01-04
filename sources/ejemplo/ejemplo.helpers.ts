import E008Query from './ejemplo.query';
import Global from '../../global_helpers/global.helpers';


class E008Helper {
  E008Qry: E008Query;
  Glb: Global;

  constructor() {
    this.E008Qry = new E008Query();
    this.Glb = new Global();
  }

}

export default E008Helper;
