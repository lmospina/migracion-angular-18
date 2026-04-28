import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentosBodegasComponent } from './documentos-bodegas.component';

describe('DocumentosBodegasComponent', () => {
  let component: DocumentosBodegasComponent;
  let fixture: ComponentFixture<DocumentosBodegasComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DocumentosBodegasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DocumentosBodegasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
