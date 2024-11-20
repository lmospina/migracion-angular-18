import { TestBed } from '@angular/core/testing';

import { I003Service } from './i003.service';

describe('I003Service', () => {
  let service: I003Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I003Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
