import { TestBed } from '@angular/core/testing';

import { AsignarPedidosService } from './asignar-pedidos.service';

describe('AsignarPedidosService', () => {
  let service: AsignarPedidosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AsignarPedidosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
