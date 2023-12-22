import { TestBed } from '@angular/core/testing';

import { RotulosService } from './rotulos.service';

describe('RotulosService', () => {
  let service: RotulosService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RotulosService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
