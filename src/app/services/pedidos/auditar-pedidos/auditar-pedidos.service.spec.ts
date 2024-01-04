import { TestBed } from '@angular/core/testing';

import { AuditarPedidosService } from './auditar-pedidos.service';

describe('AuditarPedidosService', () => {
  let service: AuditarPedidosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuditarPedidosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
