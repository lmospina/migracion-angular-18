import { TestBed } from '@angular/core/testing';

import { AsignarPedidosClientesService } from './asignar-pedidos-clientes.service';

describe('AsignarPedidosClientesService', () => {
  let service: AsignarPedidosClientesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AsignarPedidosClientesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
