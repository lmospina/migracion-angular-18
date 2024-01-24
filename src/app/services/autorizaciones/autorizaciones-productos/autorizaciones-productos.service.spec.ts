import { TestBed } from '@angular/core/testing';

import { AutorizacionesProductosService } from './autorizaciones-productos.service';

describe('AutorizacionesProductosService', () => {
  let service: AutorizacionesProductosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AutorizacionesProductosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
