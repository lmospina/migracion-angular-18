import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogExcelUploadNewComponent } from './dialog-excel-upload-new.component';

describe('DialogExcelUploadComponent', () => {
  let component: DialogExcelUploadNewComponent;
  let fixture: ComponentFixture<DialogExcelUploadNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogExcelUploadNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogExcelUploadNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
