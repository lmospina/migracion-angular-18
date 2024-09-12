import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DatosPendientesComponent } from './datos-pendientes.component';

describe('DatosPendientesComponent', () => {
  let component: DatosPendientesComponent;
  let fixture: ComponentFixture<DatosPendientesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DatosPendientesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DatosPendientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
