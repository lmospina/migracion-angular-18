import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { IngresarTraslado } from './ingresar-traslado.component';

describe('IngresarTraslado', () => {
  let component: IngresarTraslado;
  let fixture: ComponentFixture<IngresarTraslado>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ IngresarTraslado ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IngresarTraslado);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
