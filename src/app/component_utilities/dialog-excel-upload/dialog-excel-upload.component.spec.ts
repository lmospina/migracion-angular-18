import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogExcelUploadComponent } from './dialog-excel-upload.component';

describe('DialogExcelUploadComponent', () => {
  let component: DialogExcelUploadComponent;
  let fixture: ComponentFixture<DialogExcelUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogExcelUploadComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogExcelUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
