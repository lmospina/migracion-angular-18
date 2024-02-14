import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpHandler, HttpRequest, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RequestInterceptorService implements HttpInterceptor {

  constructor() { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        // Aquí puedes realizar cualquier manipulación que necesites, como agregar encabezados, modificar la solicitud, etc.
        const token = localStorage.getItem('userToken');
        console.log('headerRequest ---',token);
        console.log('Si paso :::::::::::::::::::::::::::::::::::::::');
        const modifiedReq = req.clone({
        headers: req.headers.set('token', token || '{}')
        });
        // Continúa con la solicitud modificada.
        return next.handle(modifiedReq);
    }
}
