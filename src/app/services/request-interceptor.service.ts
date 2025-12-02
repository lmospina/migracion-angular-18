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
        let modifiedReq = req;

        console.log('headerRequest ---', token);

        if (token) {
            // 2. Solo si hay token, sobrescribimos modifiedReq clonando la original
            // NOTA: No usamos 'const' ni 'let' aquí, usamos la variable de arriba.
            modifiedReq = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${token}`)
            });
        }

        // 3. Si entró al if, enviará la clonada. Si no, enviará la original.
        return next.handle(modifiedReq);
    }
}
