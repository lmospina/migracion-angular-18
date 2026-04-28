import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { CrearCasosComponent } from './crearCasos.component';

import {  } from './crearCasos.component';

describe('CrearCasos', () => {
  let component: CrearCasosComponent;
  let fixture: ComponentFixture<CrearCasosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CrearCasosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CrearCasosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
