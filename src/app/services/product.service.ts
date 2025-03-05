import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';






export interface Product {
  productId: number;
  productName: string;
  price: number;
  stock: number;
  subcategoryId: number;
  description:string;
  adminId: number;
  updateProductStatus: number;
}
@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://comp-clinic-backend-qa.us-east-1.elasticbeanstalk.com:8080/api/admin/products'; // ✅ Replace with your actual backend URL

  constructor(private http: HttpClient) {}

  
  addProduct(formData: FormData): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/create`, formData);
  }

  // addProduct(formData: FormData): Observable<HttpResponse<Product>> {
  //   return this.http.post<Product>(`${this.apiUrl}/create`, formData, {
  //     reportProgress: true,
  //     observe: 'response'
  //   }).pipe(
  //     catchError((error: HttpErrorResponse) => {
  //       console.error("Error occurred:", error);
  //       return throwError(() => new Error(error.message));
  //     })
  //   );
  // }
  
  
  
  /** Fetch all products */
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  /** Fetch a single product by ID */
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  /** Add a new product */
 

  /** Update an existing product */
  updateProduct(id: number, formData: FormData): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/update/${id}`, formData);
  }


  /** Delete a product */
  deleteProduct(id: number, status: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/updateProduct/${id}?status=${status}`, {}); // ✅ Pass an empty body
}

}
