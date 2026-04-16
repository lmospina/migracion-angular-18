import {Injectable} from '@angular/core'
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class Tabla1Service {

  constructor(private httpClient: HttpClient){}

  getData(path): Observable<any> {
    return this.httpClient.get(path);
  }
  
}
