import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JustificacionDispensacionComponent } from './justificacion-dispensacion.component';

describe('JustificacionDispensacionComponent', () => {
  let component: JustificacionDispensacionComponent;
  let fixture: ComponentFixture<JustificacionDispensacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JustificacionDispensacionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JustificacionDispensacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
