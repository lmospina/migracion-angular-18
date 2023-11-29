import { TestBed } from '@angular/core/testing';

import { AsignarPedidosFarmaciasService } from './asignar-pedidos-farmacias.service';

describe('AsignarPedidosFarmaciasService', () => {
  let service: AsignarPedidosFarmaciasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AsignarPedidosFarmaciasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
