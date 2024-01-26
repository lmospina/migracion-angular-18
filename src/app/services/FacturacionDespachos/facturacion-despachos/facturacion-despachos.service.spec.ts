import { TestBed } from '@angular/core/testing';

import { FacturacionDespachosService } from './facturacion-despachos.service';

describe('FacturacionDespachosService', () => {
  let service: FacturacionDespachosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FacturacionDespachosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
