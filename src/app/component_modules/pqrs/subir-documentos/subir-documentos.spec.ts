import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubirDocumentosComponent } from './subir-documentos.component';

describe('SubirDocumentosComponent', () => {
  let component: SubirDocumentosComponent;
  let fixture: ComponentFixture<SubirDocumentosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SubirDocumentosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubirDocumentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
