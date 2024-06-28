import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificacionParametrizacionComponent } from './modificacion-parametrizacion.component';

describe('ModificacionParametrizacionComponent', () => {
  let component: ModificacionParametrizacionComponent;
  let fixture: ComponentFixture<ModificacionParametrizacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModificacionParametrizacionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificacionParametrizacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
