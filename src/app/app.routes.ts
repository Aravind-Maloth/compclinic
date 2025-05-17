import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { AboutusComponent } from './components/aboutus/aboutus.component';
import { ServicesComponent } from './components/services/services.component';
import { FooterComponent } from './components/footer/footer.component';
import { AdminDashboardComponent } from './components/layout/admin-dashboard/admin-dashboard.component';
import { CategoriesComponent } from './components/admin/categories/categories.component';
import { SubcategoriesComponent } from './components/admin/subcategories/subcategories.component';
import { ProductsComponent } from './components/admin/products/products.component';
import { CategoryFormComponent } from './components/admin/category-form/category-form.component';
import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { ChangepasswordComponent } from './components/admin/changepassword/changepassword.component';
import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductDetailsComponent } from './components/product-details/product-details.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { CartlistComponent } from './components/cartlist/cartlist.component';
import { ServiceCategoryComponent } from './components/admin/service-category/service-category.component';
import { AddServiceComponent } from './components/admin/add-service/add-service.component';
import { ServiceCategoriesComponent } from './components/admin/service-categories/service-categories.component';
import { SuccessComponent } from './components/success/success.component';
import { CheckoutNewComponent } from './components/checkout-new/checkout-new.component';
import { SimilarProductsComponent } from './components/admin/similar-products/similar-products.component';
import { authGuard } from './guards/auth.guard';
import { authChildGuard } from './guards/auth-child.guard';

export const routes: Routes = [
 { path: '', component: HomeComponent },
 { path: 'product-list', component: ProductListComponent },
 { path: 'product-details', component: ProductDetailsComponent },
 { path: 'wishlist', component: WishlistComponent },
 { path: 'cartlist', component: CartlistComponent },
 { path: 'about-us', component: AboutusComponent },
 { path: 'services', component: ServicesComponent },
 { path: 'footer', component: FooterComponent },
 { path: 'success', component: SuccessComponent },
 { path: 'checkout-new', component: CheckoutNewComponent },

 {
  path: 'admin',
  canActivate: [authGuard], //  Guard all /admin/** routes
  children: [
    { path: '', redirectTo: 'admindashboard', pathMatch: 'full' },
    { path: 'admindashboard', component: AdminDashboardComponent },
    { path: 'categories', component: CategoriesComponent },
    { path: 'category-form', component: CategoryFormComponent },
    { path: 'subcategories', component: SubcategoriesComponent },
    { path: 'products', component: ProductsComponent },
    { path: 'change-password', component: ChangepasswordComponent },
    { path: 'service-category', component: ServiceCategoryComponent },
    { path: 'service-categories', component: ServiceCategoriesComponent },
    { path: 'add-service', component: AddServiceComponent },
    { path: 'similarProducts', component: SimilarProductsComponent }
  ]
},

{ path: 'login', component: AdminLoginComponent },

{ path: '', redirectTo: '/login', pathMatch: 'full' }
];
