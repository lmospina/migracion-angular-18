import { ComponentFixture, TestBed } from '@angular/core/testing';

import { E007Component } from './e007.component';

describe('E007Component', () => {
  let component: E007Component;
  let fixture: ComponentFixture<E007Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ E007Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(E007Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
