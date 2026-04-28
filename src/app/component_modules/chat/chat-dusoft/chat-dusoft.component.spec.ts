import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatDusoftComponent } from './chat-dusoft.component';

describe('ChatDusoftComponent', () => {
  let component: ChatDusoftComponent;
  let fixture: ComponentFixture<ChatDusoftComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ChatDusoftComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatDusoftComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
