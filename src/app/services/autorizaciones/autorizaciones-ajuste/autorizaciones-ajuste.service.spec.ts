import { TestBed } from '@angular/core/testing';

import { AutorizacionesAjusteService } from './autorizaciones-ajuste.service';

describe('AutorizacionesProductosService', () => {
  let service: AutorizacionesAjusteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AutorizacionesAjusteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
