import { TestBed } from '@angular/core/testing';

import { CrearCotizacionesService } from './crear-cotizaciones.service';

describe('CrearCotizacionesService', () => {
  let service: CrearCotizacionesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CrearCotizacionesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
