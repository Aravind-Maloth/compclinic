import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';


export interface Product {
  productId: number;
  productName: string;
  price: number;
  stock: number;
  subcategoryId: number;
  categoryId:number;
  shortDescription:string;
  description:string;
  adminId: number;
  updateProductStatus: number;
  productImage:string;
  imageName:string;
}
@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl =  'http://34.233.136.131:8080';

  constructor(private http: HttpClient) {}


  addProduct(formData: FormData): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/api/admin/products/create`, formData);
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
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products`);
  }

  /** Fetch a single product by ID */
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/api/admin/products/${id}`);
  }

  /** Add a new product */


  /** Update an existing product */
  updateProduct(id: number, formData: FormData): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/api/admin/products/update/${id}`, formData);
  }

  /** Delete a product */
  deleteProduct(id: number, status: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/api/admin/products/updateProduct/${id}?status=${status}`, {}); // ✅ Pass an empty body
  }

  getActiveProducts():Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/activeProducts`);
  }

  getProductsByCategoryId(categoryid:number):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/getProductsByCategory/${categoryid}`);
  }

  getActiveProductByName(productName:string):Observable<Product[]>{
    return this.http.get<Product[]>(`${this.apiUrl}/api/admin/products/getActiveProductByName/${productName}`);
  }
}
