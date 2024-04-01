import { TestBed } from '@angular/core/testing';

import { FacturacionProveedoresService } from './facturacion-proveedores.service';

describe('FacturacionProveedoresService', () => {
  let service: FacturacionProveedoresService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FacturacionProveedoresService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
