import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I013Component } from './i013.component';

describe('I013Component', () => {
  let component: I013Component;
  let fixture: ComponentFixture<I013Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I013Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I013Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
