import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I003Component } from './i003.component';

describe('I003Component', () => {
  let component: I003Component;
  let fixture: ComponentFixture<I003Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I003Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I003Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
