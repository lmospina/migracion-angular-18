import E008Query from './E008.query';
import Error from '../../../global_helpers/error/error.helpers';
import Redis from '../../../config/redis';
const { promisify } = require('util');
import Global from '../../../global_helpers/global.helpers';


class E008Helper {
  E008Query: E008Query;
  Err: Error;
  Glb: any;

  constructor() {
    this.E008Query = new E008Query();
    this.Err = new Error();
    this.Glb = new Global();
  }

}

export default E008Helper;
