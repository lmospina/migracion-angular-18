import { TestBed } from '@angular/core/testing';

import { CodificacionProductosService } from './codificacionProductos.service';

describe('CodificacionProductosService', () => {
  let service: CodificacionProductosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CodificacionProductosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
