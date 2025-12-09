import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I015Component } from './i015.component';

describe('I015Component', () => {
  let component: I015Component;
  let fixture: ComponentFixture<I015Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I015Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I015Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
