import { Router } from 'express';
import TemperaturasController from '../sources/temperaturas/temperaturas.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const Temperaturas: TemperaturasController = new TemperaturasController();
const wrap: object = { ctrl: Temperaturas, file: 'temperatura' };

router.get('/neveras', (req, res) =>
    tcWrapper(Temperaturas.listarNeveras, wrap, req, res)()
);
router.post('/registro', (req, res) =>
    tcWrapper(Temperaturas.registrarTemperatura, wrap, req, res)()
);
// router.get('/historial', (req, res) =>
//     tcWrapper(Temperaturas.consultarHistorial, wrap, req, res)()
// );
// router.get('/alertas-pendientes', (req, res) =>
//     tcWrapper(Temperaturas.consultarAlertasPendientes, wrap, req, res)()
// );
// router.post('/marcar-alerta', (req, res) =>
//     tcWrapper(Temperaturas.marcarAlertaEnviada, wrap, req, res)()
// );

router.get('/listar-dashboard', (req, res) =>
    tcWrapper(Temperaturas.listarNeverasDashboard, wrap, req, res)()
);
router.get('/listarNeveras', (req, res) =>
    tcWrapper(Temperaturas.listarNeveras, wrap, req, res)()
);
router.get('/generarPdfTemperaturas', (req, res) =>
    tcWrapper(Temperaturas.generarPdfTemperaturas, wrap, req, res)()
);

export default router;
