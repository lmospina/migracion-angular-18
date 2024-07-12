import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProductosDocumentosComponent2 } from './listar-productos-documentos2.component';

describe('ListarProductosDocumentosComponent2', () => {
  let component: ListarProductosDocumentosComponent2;
  let fixture: ComponentFixture<ListarProductosDocumentosComponent2>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarProductosDocumentosComponent2 ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarProductosDocumentosComponent2);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
