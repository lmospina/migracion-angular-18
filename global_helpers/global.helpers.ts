import jsRenderTemplate from 'jsrender';
import htmlPdf from 'html-pdf';

class Global {
    htmlPdf: any;
    jsrender: any;

    constructor(){
        this.jsrender = jsRenderTemplate;
        this.htmlPdf = htmlPdf;
    }

    async generatePdf(obj: any={}) {
        console.log('Test');
        if (!obj.html) { obj.html = 'Sin Html!'; }
        if (!obj.name) { obj.name = 'Reporte'; }
        if (!obj.directory) { obj.directory = '../../src/assets/documents_generated/generals'; }

        obj.name += '_' + (new Date()).getTime() + ".pdf";
        obj.addressPdf = obj.directory + '/' + obj.name;
        //console.log('before');
        const html = (this.jsrender.templates(obj.html)).render(obj.data);
        //console.log('obj.addressPdf: ', obj.addressPdf);
        //console.log('html: ', html);

        return await (this.htmlPdf.create(html).toFile(obj.addressPdf, function(err:any, res:any) {
            //console.log('Error: ', err);
            if (err) throw err;
            //console.log('res: ', res.filename);
            return res.filename.toString();
        }));
    }

    diferenciafechaActualMs(fecha_anterior: any){
        var fechaActual = Date.now();
        return fechaActual - fecha_anterior
    }
}

export default Global;