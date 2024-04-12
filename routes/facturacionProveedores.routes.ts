import { Router } from 'express';
import facturacionProveedoresController from '../sources/facturacionProveedores/facturacionProveedores.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const FacturacionProveedores:facturacionProveedoresController = new facturacionProveedoresController();
const wrap:object = {ctrl: FacturacionProveedores, file: 'FacturacionProveedores'};


router.route('/ingresarFactura')
    .post((req: any, res: any) => tcWrapper(FacturacionProveedores.ingresarFactura, wrap, req, res)());

router.route('/ingresar_factura')
    .post((req: any, res: any) => tcWrapper(FacturacionProveedores.ingresar_factura, wrap, req, res)());

router.route('/listarOrdenesCompraProveedor')
    .get((req: any, res: any) => tcWrapper(FacturacionProveedores.listarOrdenesCompraProveedor, wrap, req, res)());

router.route('/detalleRecepcionParcial')
    .get((req: any, res: any) => tcWrapper(FacturacionProveedores.detalleRecepcionParcial, wrap, req, res)());

router.route('/consultarFacturaProveedor')
    .get((req: any, res: any) => tcWrapper(FacturacionProveedores.consultarFacturaProveedor, wrap, req, res)());

router.route('/reporteFactura')
    .get((req: any, res: any) => tcWrapper(FacturacionProveedores.reporteFactura, wrap, req, res)());

router.route('/sincronizarFi')
    .post((req: any, res: any) => tcWrapper(FacturacionProveedores.sincronizarFi, wrap, req, res)());

router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente PedidosCliente'));


export default router;