import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftTituloModuloComponent } from './dft-titulo-modulo.component';

describe('DftTituloModuloComponent', () => {
  let component: DftTituloModuloComponent;
  let fixture: ComponentFixture<DftTituloModuloComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DftTituloModuloComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftTituloModuloComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
