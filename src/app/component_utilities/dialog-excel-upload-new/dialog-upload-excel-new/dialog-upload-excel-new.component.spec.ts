import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogUploadExcelNewComponent } from './dialog-upload-excel-new.component';

describe('DialogUploadExcelNewComponent', () => {
  let component: DialogUploadExcelNewComponent;
  let fixture: ComponentFixture<DialogUploadExcelNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogUploadExcelNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogUploadExcelNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
