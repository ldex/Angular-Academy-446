import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, EMPTY, combineLatest, Subscription, tap, catchError, startWith, count, map, debounceTime, filter, distinctUntilChanged } from 'rxjs';

import { Product } from '../product.interface';
import { ProductService } from '../../services/product.service';
import { FavouriteService } from '../../services/favourite.service';
import { AsyncPipe, UpperCasePipe, SlicePipe, CurrencyPipe } from '@angular/common';
import { LoadingComponent } from 'src/app/shared/loading/loading.component';
import { LoadingService } from 'src/app/loading.service';

@Component({
    selector: 'app-product-list',
    templateUrl: './product-list.component.html',
    styleUrls: ['./product-list.component.css'],
    imports: [RouterLink, AsyncPipe, UpperCasePipe, SlicePipe, CurrencyPipe, ReactiveFormsModule]
})
export class ProductListComponent implements OnInit {

  title: string = 'Products';
  selectedProduct: Product;
  message: string;

  products$: Observable<Product[]>;
  productsNumber$: Observable<number>;
  filter$: Observable<string>;
  filteredProducts$: Observable<Product[]>;
  isFiltered$: Observable<boolean>;

  errorMessage;
  filter: FormControl = new FormControl()

  constructor(
    private productService: ProductService,
    private favouriteService: FavouriteService,
    private loadingService: LoadingService,
    private router: Router) {
  }

  ngOnInit(): void {



    this
      .favouriteService
      .favouriteAdded$
      .pipe(
        tap(console.log)
      )
      .subscribe(
        product => {
          if(product) {
            this.message = 'Product ' + product.name + ' added to your favourites!'
          } else {
            this.message = ''
          }
        }
      )


    this.products$ = this.productService.products$;


    this.loadingService.showLoaderUntilCompleted(this.products$)

    this.filter$ = this
                    .filter
                    .valueChanges
                    .pipe(
                      tap(console.info),
                      map(text => text.trim()),
                      filter(text => text == "" || text.length >= 3),
                      debounceTime(500),
                      distinctUntilChanged(),
                      tap(console.info),
                      tap(
                        text => {
                          console.log(text);
                          this.resetPagination()
                        }
                      ),
                      startWith("")
                    )

    this.isFiltered$ = this
                          .filter$
                          .pipe(
                            map(text => text.length > 0),
                            tap(console.info)
                          )

    this.filteredProducts$ = combineLatest([this.products$, this.filter$])
        .pipe(
          map(([products, filterString]) =>
            products.filter(product =>
              product.name.toLowerCase().includes(filterString.toLowerCase())
            )
          )
      )

    this.productsNumber$ = this
                      .filteredProducts$
                      .pipe(
                        map(products => products.length),
                        startWith(0)
                      )
  }

  get favourites(): number {
    return this.favouriteService.getFavouritesNb();
  }

  // Pagination
  pageSize = 5;
  start = 0;
  end = this.pageSize;
  currentPage = 1;

  previousPage() {
    this.start -= this.pageSize;
    this.end -= this.pageSize;
    this.currentPage--;
    this.selectedProduct = null;
  }

  nextPage() {
    this.start += this.pageSize;
    this.end += this.pageSize;
    this.currentPage++;
    this.selectedProduct = null;
  }

  onSelect(product: Product) {
    this.selectedProduct = product;
    this.router.navigateByUrl('/products/' + product.id);
  }

  reset() {
    this.productService.resetList();
    this.router.navigateByUrl('/products'); // self navigation to force data update
  }

  resetPagination() {
    this.start = 0;
    this.end = this.pageSize;
    this.currentPage = 1;
  }
}
