import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I012Component } from './i012.component';

describe('I012Component', () => {
  let component: I012Component;
  let fixture: ComponentFixture<I012Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I012Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I012Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
