import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenerarRotuloComponent } from './generar-rotulo.component';

describe('GenerarRotuloComponent', () => {
  let component: GenerarRotuloComponent;
  let fixture: ComponentFixture<GenerarRotuloComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GenerarRotuloComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenerarRotuloComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
