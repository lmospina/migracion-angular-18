import { TestBed } from '@angular/core/testing';

import { I014Service } from './i014.service';

describe('I014Service', () => {
  let service: I014Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I014Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
