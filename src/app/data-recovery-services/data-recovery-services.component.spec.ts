import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataRecoveryServicesComponent } from './data-recovery-services.component';

describe('DataRecoveryServicesComponent', () => {
  let component: DataRecoveryServicesComponent;
  let fixture: ComponentFixture<DataRecoveryServicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataRecoveryServicesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DataRecoveryServicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
