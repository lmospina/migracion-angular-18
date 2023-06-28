import { TestBed } from '@angular/core/testing';

import { GestionarPedidosFarmaciasService } from './gestionar-pedidos-farmacias.service';

describe('GestionarPedidosFarmaciasService', () => {
  let service: GestionarPedidosFarmaciasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GestionarPedidosFarmaciasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
