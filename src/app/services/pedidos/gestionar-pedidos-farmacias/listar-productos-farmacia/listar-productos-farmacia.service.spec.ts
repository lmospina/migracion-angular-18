import { TestBed } from '@angular/core/testing';

import { ListarProductosFarmaciaService } from './listar-productos-farmacia.service';

describe('ListarProductosFarmaciaService', () => {
  let service: ListarProductosFarmaciaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarProductosFarmaciaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
