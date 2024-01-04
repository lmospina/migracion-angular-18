import { TestBed } from '@angular/core/testing';

import { SeparacionProductosService } from './separacion-productos.service';

describe('SeparacionProductosService', () => {
  let service: SeparacionProductosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeparacionProductosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
