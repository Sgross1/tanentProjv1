import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestWizardComponent } from './request-wizard.component';

describe('RequestWizardComponent', () => {
  let component: RequestWizardComponent;
  let fixture: ComponentFixture<RequestWizardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RequestWizardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RequestWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
