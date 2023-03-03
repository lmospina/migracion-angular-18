import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { verMovimientos } from './ver-movimientos.component';

describe('verMovimientos', () => {
  let component: verMovimientos;
  let fixture: ComponentFixture<verMovimientos>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ verMovimientos ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(verMovimientos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
