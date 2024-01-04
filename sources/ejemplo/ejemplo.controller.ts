import {Request, Response, NextFunction} from 'express';
import E008Helper from './ejemplo.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class E008Controller {
    E008Helper: any;
    Err: any;
    Glb: any;

    constructor () {
        this.E008Helper = new E008Helper();
        this.Err = new Error();
        this.Glb = new Global();
    }



}
