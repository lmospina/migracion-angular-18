import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarCodificacionProductosComponent } from './listar-codificacion-productos.component';

describe('ListarCodificacionProductosComponent', () => {
  let component: ListarCodificacionProductosComponent;
  let fixture: ComponentFixture<ListarCodificacionProductosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarCodificacionProductosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarCodificacionProductosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
