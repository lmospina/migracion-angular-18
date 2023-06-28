import { TestBed } from '@angular/core/testing';

import { ListarPedidosFarmaciasService } from './listar-pedidos-farmacias.service';

describe('ListarPedidosFarmaciasService', () => {
  let service: ListarPedidosFarmaciasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarPedidosFarmaciasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
