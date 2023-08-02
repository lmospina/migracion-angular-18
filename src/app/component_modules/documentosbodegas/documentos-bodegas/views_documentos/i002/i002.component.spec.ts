import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I002Component } from './i002.component';

describe('I002Component', () => {
  let component: I002Component;
  let fixture: ComponentFixture<I002Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I002Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I002Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
