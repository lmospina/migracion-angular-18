import { TestBed } from '@angular/core/testing';

import { kardexService } from './kardex.service';

describe('kardexService', () => {
  let service: kardexService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(kardexService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
