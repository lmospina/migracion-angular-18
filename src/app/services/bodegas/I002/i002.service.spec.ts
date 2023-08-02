import { TestBed } from '@angular/core/testing';

import { I002Service } from '../I002/i002.service';

describe('E007Service', () => {
  let service: I002Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I002Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
