import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Oee } from './oee';

describe('Oee', () => {
  let component: Oee;
  let fixture: ComponentFixture<Oee>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Oee],
    }).compileComponents();

    fixture = TestBed.createComponent(Oee);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
