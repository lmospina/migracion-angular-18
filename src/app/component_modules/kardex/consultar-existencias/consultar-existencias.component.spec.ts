import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultarExistenciasComponent } from './consultar-existencias.component';

describe('ConsultarExistenciasComponent', () => {
  let component: ConsultarExistenciasComponent;
  let fixture: ComponentFixture<ConsultarExistenciasComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ConsultarExistenciasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConsultarExistenciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
