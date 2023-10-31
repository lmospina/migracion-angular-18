import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogUploadExcelComponent } from './dialog-upload-excel.component';

describe('DialogUploadExcelComponent', () => {
  let component: DialogUploadExcelComponent;
  let fixture: ComponentFixture<DialogUploadExcelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogUploadExcelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogUploadExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
