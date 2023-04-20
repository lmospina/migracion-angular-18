import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProductosCPComponent } from './listar-productos.component';

describe('ListarProductosCPComponent', () => {
  let component: ListarProductosCPComponent;
  let fixture: ComponentFixture<ListarProductosCPComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarProductosCPComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarProductosCPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
