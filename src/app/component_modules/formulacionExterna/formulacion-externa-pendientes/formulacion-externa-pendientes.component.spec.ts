import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormulacionExternaPendientesComponent } from './formulacion-externa-pendientes.component';

describe('FormulacionExternaPendientesComponent', () => {
  let component: FormulacionExternaPendientesComponent;
  let fixture: ComponentFixture<FormulacionExternaPendientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormulacionExternaPendientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormulacionExternaPendientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
