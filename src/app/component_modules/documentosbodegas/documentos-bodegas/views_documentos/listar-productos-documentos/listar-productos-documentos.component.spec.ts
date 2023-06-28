import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarProductosDocumentosComponent } from './listar-productos-documentos.component';

describe('ListarProductosDocumentosComponent', () => {
  let component: ListarProductosDocumentosComponent;
  let fixture: ComponentFixture<ListarProductosDocumentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarProductosDocumentosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarProductosDocumentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
