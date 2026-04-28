import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProductosCPComponent } from './listar-productos.component';

describe('ListarProductosCPComponent', () => {
  let component: ListarProductosCPComponent;
  let fixture: ComponentFixture<ListarProductosCPComponent>;

  beforeEach(waitForAsync(() => {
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
