import { TestBed } from '@angular/core/testing';

import { ListarPedidosClientesService } from './listar-pedidos-clientes.service';

describe('ListarPedidosClientesService', () => {
  let service: ListarPedidosClientesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarPedidosClientesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
