import { Request, Response, NextFunction } from 'express';
import openFilesExternalsHelper from './openFilesExternals.helpers';
import jwt from 'jsonwebtoken';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';
import Cnts from '../../lib/Constants';
import fs from 'fs';


export default class openFilesExternalsController {

    ofeHelper: openFilesExternalsHelper;
    Error: any;
    Glb: any;

    constructor() {
        this.ofeHelper = new openFilesExternalsHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async apiOpenExternaFiles(req: Request, res: Response)
    {
            const { carpeta, filename } = req.params;
            console.log(`Buscando en carpeta: ${carpeta}, archivo: ${filename}`);

            // const UPLOADS_DIR = '/home/duanaltda/aplicaciones/files_upload_systems';
            const UPLOADS_DIR = Cnts.urlFileExternalUpload;
            console.log("UPLOADS_DIR >>>>>>>>> ", UPLOADS_DIR);


            if (filename.includes('..') || carpeta.includes('..')) {
                return res.status(400).send('Nombre de archivo inválido.');
            }

            // const filePath = path.resolve(UPLOADS_DIR, filename);
            const filePath = `${UPLOADS_DIR}/${carpeta}/${filename}`;
            console.log('filePath :::::::::::::::::::::', filePath);

            fs.access(filePath, fs.constants.F_OK, (err) => {
                if (err) return res.status(404).send('Archivo no encontrado.');
                res.sendFile(filePath);
            });
    }

    async getUrlExternalFiles(req: Request, res: Response)
    {
        let data:any = req.query;
        let campos = [
            {op: 'carpeta', txt: 'carpeta'},
            {op: 'filename', txt: 'nombre del archivo'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data['host']=req.headers.host;
        let response = await this.ofeHelper.getUrlExternalFiles(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }


}
