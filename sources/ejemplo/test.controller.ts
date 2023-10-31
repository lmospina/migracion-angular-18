import {Request, Response, NextFunction} from 'express';
import TestHelper from './test.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class TestController {
    TestHelper: any;
    Error: any;
    Global: any;

    constructor () {
        this.TestHelper = new TestHelper();
        this.Error = new Error();
        this.Global = new Global();
    }
}
