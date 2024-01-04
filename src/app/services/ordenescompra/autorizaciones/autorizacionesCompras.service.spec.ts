import { TestBed } from '@angular/core/testing';

import { AutorizacionesComprasService } from './autorizacionesCompras.service';

describe('AutorizacionesComprasService', () => {
  let service: AutorizacionesComprasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AutorizacionesComprasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
