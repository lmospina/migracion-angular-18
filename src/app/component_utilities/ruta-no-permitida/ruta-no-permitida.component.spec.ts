import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RutaNoPermitidaComponent } from './ruta-no-permitida.component';

describe('RutaNoPermitidaComponent', () => {
  let component: RutaNoPermitidaComponent;
  let fixture: ComponentFixture<RutaNoPermitidaComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RutaNoPermitidaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RutaNoPermitidaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
