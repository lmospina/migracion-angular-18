import { TestBed } from '@angular/core/testing';

import { ListarProductosClientesService } from './listar-productos-clientes.service';

describe('ListarProductosClientesService', () => {
  let service: ListarProductosClientesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarProductosClientesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
