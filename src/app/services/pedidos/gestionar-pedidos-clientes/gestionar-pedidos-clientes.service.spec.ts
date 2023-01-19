import { TestBed } from '@angular/core/testing';

import { GestionarPedidosClientesService } from './gestionar-pedidos-clientes.service';

describe('GestionarPedidosClientesService', () => {
  let service: GestionarPedidosClientesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GestionarPedidosClientesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
