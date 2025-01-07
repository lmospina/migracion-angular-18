import { TestBed } from '@angular/core/testing';

import { TrazabilidadPendientesService } from './trazabilidadPendientes.service';

describe('TrazabilidadPendientesService', () => {
  let service: TrazabilidadPendientesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TrazabilidadPendientesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
