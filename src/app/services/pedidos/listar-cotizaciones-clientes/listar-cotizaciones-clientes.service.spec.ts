import { TestBed } from '@angular/core/testing';

import { ListarCotizacionesClientesService } from './listar-cotizaciones-clientes.service';

describe('ListarCotizacionesClientesService', () => {
  let service: ListarCotizacionesClientesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarCotizacionesClientesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
