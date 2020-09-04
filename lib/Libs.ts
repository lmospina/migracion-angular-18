//import nodemailer from 'nodemailer';
//import htmlPdf from 'html-pdf';
//import jsRenderTemplate from 'jsrender';

class Libs {
    nodemailer = ()=>{ require('nodemailer');}
    htmlPdf = ()=>{ require('html-pdf'); }
    jsRenderTemplate  = ()=>{ require('jsrender'); }
    fs = ()=>{ require('fs-extra') }
}

export default Libs;