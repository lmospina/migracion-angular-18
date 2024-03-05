import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscarRemisiones } from './buscar-remisiones.component';

describe('BuscarRemisiones', () => {
  let component: BuscarRemisiones;
  let fixture: ComponentFixture<BuscarRemisiones>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BuscarRemisiones ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BuscarRemisiones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
