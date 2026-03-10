import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UniversityStats } from './university-stats';

describe('UniversityStats', () => {
  let component: UniversityStats;
  let fixture: ComponentFixture<UniversityStats>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UniversityStats]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UniversityStats);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
