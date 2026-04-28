import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerarPlantilla } from './generar-plantilla.component';

describe('GenerarPlantilla', () => {
  let component: GenerarPlantilla;
  let fixture: ComponentFixture<GenerarPlantilla>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GenerarPlantilla ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GenerarPlantilla);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
