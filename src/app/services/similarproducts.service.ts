import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface SimilarProducts {
  id?: number;
  productId?:number;
  similarProductIds?: number[];
  deletesimilarProductIds?: number[];
  createdBy?:number;
}

@Injectable({
  providedIn: 'root'
})
export class SimilarproductsService {
  
  private apiUrl =  'https://3.93.178.127:8080';

  constructor(private http: HttpClient) { }

  addSimilarProducts(similarProducts: SimilarProducts): Observable<string> {
      return this.http.post<string>(`${this.apiUrl}/api/similar-products/saveAll`,similarProducts, { responseType: 'text' as 'json' });
    }
}
