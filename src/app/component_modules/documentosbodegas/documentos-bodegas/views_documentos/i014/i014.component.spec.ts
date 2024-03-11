import { ComponentFixture, TestBed } from '@angular/core/testing';

import { I014Component } from './i014.component';

describe('I014Component', () => {
  let component: I014Component;
  let fixture: ComponentFixture<I014Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ I014Component ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(I014Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
