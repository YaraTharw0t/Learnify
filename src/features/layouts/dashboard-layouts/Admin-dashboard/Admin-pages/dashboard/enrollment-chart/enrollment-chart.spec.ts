import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnrollmentChart } from './enrollment-chart';

describe('EnrollmentChart', () => {
  let component: EnrollmentChart;
  let fixture: ComponentFixture<EnrollmentChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnrollmentChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnrollmentChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
