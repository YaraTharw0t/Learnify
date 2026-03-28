import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorSidebar } from './Doctor-sidebar';

describe('DoctorSidebar', () => {
  let component: DoctorSidebar;
  let fixture: ComponentFixture<DoctorSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorSidebar]
    })
      .compileComponents();

    fixture = TestBed.createComponent(DoctorSidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
