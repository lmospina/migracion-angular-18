import { TestBed } from '@angular/core/testing';

import { planillasDespachoService } from './planillasDespacho.service';

describe('planillasDespachoService', () => {
  let service: planillasDespachoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(planillasDespachoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
