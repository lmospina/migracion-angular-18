import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreacionContratoClientesComponent } from './creacion-contrato-clientes.component';

describe('CreacionContratoClientesComponent', () => {
  let component: CreacionContratoClientesComponent;
  let fixture: ComponentFixture<CreacionContratoClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreacionContratoClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreacionContratoClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
