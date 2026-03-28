import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveCurriculum } from './active-curriculum';

describe('ActiveCurriculum', () => {
  let component: ActiveCurriculum;
  let fixture: ComponentFixture<ActiveCurriculum>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActiveCurriculum]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiveCurriculum);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
