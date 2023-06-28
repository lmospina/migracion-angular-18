import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProductosFarmaciaComponent } from './listar-productos-farmacia.component';

describe('ListarProductosFarmaciaComponent', () => {
  let component: ListarProductosFarmaciaComponent;
  let fixture: ComponentFixture<ListarProductosFarmaciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarProductosFarmaciaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarProductosFarmaciaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
