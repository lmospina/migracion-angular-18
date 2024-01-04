import { TestBed } from '@angular/core/testing';

import { DispensarFormulangService } from './dispensar-formulang.service';

describe('DispensarFormulangService', () => {
  let service: DispensarFormulangService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DispensarFormulangService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
