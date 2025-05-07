import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, Routes, withHashLocation } from '@angular/router';

import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HomeComponent } from './components/home/home.component';
import { AboutusComponent } from './components/aboutus/aboutus.component';
import { ServicesComponent } from './components/services/services.component';
import { FooterComponent } from './components/footer/footer.component';
import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { AdminDashboardComponent } from './components/layout/admin-dashboard/admin-dashboard.component';
import { CategoriesComponent } from './components/admin/categories/categories.component';
import { CategoryFormComponent } from './components/admin/category-form/category-form.component';
import { SubcategoriesComponent } from './components/admin/subcategories/subcategories.component';
import { ProductsComponent } from './components/admin/products/products.component';
import { ChangepasswordComponent } from './components/admin/changepassword/changepassword.component';
import { DataRecoveryServicesComponent } from './data-recovery-services/data-recovery-services.component';
import { DesktopLaptopRepComponent } from './desktop-laptop-rep/desktop-laptop-rep.component';
import { NetworkserviceComponent } from './networkservice/networkservice.component';
import { IpadRepComponent } from './ipad-rep/ipad-rep.component';
import { ContactUsComponent } from './contact-us/contact-us.component';
import { PartnerComponent } from './partner/partner.component';import { ProductListComponent } from './components/product-list/product-list.component';
import { ProductDetailsComponent } from './components/product-details/product-details.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { CartlistComponent } from './components/cartlist/cartlist.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { DashboardReportsComponent } from './components/layout/dashboard-reports/dashboard-reports.component';
import { ServiceCategoryComponent } from './components/admin/service-category/service-category.component';
import { AddServiceComponent } from './components/admin/add-service/add-service.component';
import { ServiceCategoriesComponent } from './components/admin/service-categories/service-categories.component';
import { SuccessComponent } from './components/success/success.component';
import { CheckoutNewComponent } from './components/checkout-new/checkout-new.component';
import { ReportsComponent } from './components/layout/reports/reports.component';
import { SimilarProductsComponent } from './components/admin/similar-products/similar-products.component';
import { TaxComponent } from './components/tax/tax.component';
import { authInterceptor } from './interceptors/auth.interceptor';
import { authGuard } from './guards/auth.guard';
import { NgIdleKeepaliveModule } from '@ng-idle/keepalive';
const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'product-list', component: ProductListComponent },
  { path: 'product-details', component: ProductDetailsComponent },
  { path: 'wishlist', component: WishlistComponent },
  { path: 'cartlist', component: CartlistComponent },
  { path: 'about-us', component: AboutusComponent },
  { path: 'services', component: ServicesComponent },
  { path:'contact-us',component:ContactUsComponent},
  { path: 'footer', component: FooterComponent },
  { path: 'login', component: AdminLoginComponent },
   { path:'datarecovery',component:DataRecoveryServicesComponent},
    {path:'desktoprep',component:DesktopLaptopRepComponent},
    {path:'ipadrep',component:IpadRepComponent},
    {path:'networkservice',component:NetworkserviceComponent},
    {path:'partner',component:PartnerComponent},
    { path: 'success', component: SuccessComponent },
    { path: 'checkout-new', component:CheckoutNewComponent},
  {
    path: 'admin',canActivate: [authGuard],
    component: AdminDashboardComponent,
    children: [

      { path: '', redirectTo: 'admindashboard', pathMatch: 'full' },
      {path:'admindashboard',component:DashboardReportsComponent},
      { path: 'categories', component: CategoriesComponent },
      { path: 'category-form', component: CategoryFormComponent },
      { path: 'subcategories', component: SubcategoriesComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'change-password', component: ChangepasswordComponent },
      { path: 'service-category', component: ServiceCategoryComponent },
     { path: 'service-categories', component: ServiceCategoriesComponent },
      { path: 'add-service', component: AddServiceComponent },
      {path:'reports',component:ReportsComponent},
      {path:'similarProducts',component:SimilarProductsComponent},
      {path:'tax',component:TaxComponent},
      // {path:'pending',component:ReportsComponent},
      // {path:'delivered',component:ReportsComponent}
      ],
  },
  { path: '**', redirectTo: '', pathMatch: 'full' }, // Redirect unknown routes to home
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideClientHydration(withEventReplay()),
    provideAnimationsAsync(),
    provideAnimationsAsync(),importProvidersFrom(NgxChartsModule),importProvidersFrom(NgIdleKeepaliveModule.forRoot())

  ],
};
