import { TestBed } from '@angular/core/testing';

import { SimilarproductsService } from './similarproducts.service';

describe('SimilarproductsService', () => {
  let service: SimilarproductsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SimilarproductsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
