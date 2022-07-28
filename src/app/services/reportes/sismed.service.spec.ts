import { TestBed } from '@angular/core/testing';

import { SismedService } from './sismed.service';

describe('SismedService', () => {
  let service: SismedService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SismedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
