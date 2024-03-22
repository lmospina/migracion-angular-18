import { TestBed } from '@angular/core/testing';

import { I011Service } from './i011.service';

describe('I011Service', () => {
  let service: I011Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I011Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
