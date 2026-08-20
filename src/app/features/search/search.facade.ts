import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { MovieService } from '../../core/services/movie.service';
import { Movie, mapMovieDTOToMovie } from '../../models/movie.model';

interface CacheEntry {
  movies: Movie[];
  currentPage: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class SearchFacade {
  private readonly movieService = inject(MovieService);
  private readonly cache = new Map<string, CacheEntry>();

  private readonly moviesSubject = new BehaviorSubject<Movie[]>([]);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly loadingMoreSubject = new BehaviorSubject<boolean>(false);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);
  private readonly hasMoreSubject = new BehaviorSubject<boolean>(false);

  readonly movies$: Observable<Movie[]> = this.moviesSubject.asObservable();
  readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();
  readonly loadingMore$: Observable<boolean> = this.loadingMoreSubject.asObservable();
  readonly error$: Observable<string | null> = this.errorSubject.asObservable();
  readonly hasMore$: Observable<boolean> = this.hasMoreSubject.asObservable();

  private lastCacheKey = '';
  private currentQuery = '';
  private currentYear = '';
  private currentMinRating = 0;
  private currentPage = 1;
  private totalPages = 1;

  search(query: string, year: string, minRating: number): void {
    const trimmedQuery = query.trim();
    this.currentQuery = trimmedQuery;
    this.currentYear = year;
    this.currentMinRating = minRating;

    if (!trimmedQuery) {
      this.moviesSubject.next([]);
      this.errorSubject.next(null);
      this.loadingSubject.next(false);
      this.hasMoreSubject.next(false);
      this.lastCacheKey = '';
      return;
    }

    const cacheKey = `${trimmedQuery}|${year}`;

    if (this.cache.has(cacheKey)) {
      const entry = this.cache.get(cacheKey)!;
      this.currentPage = entry.currentPage;
      this.totalPages = entry.totalPages;
      this.lastCacheKey = cacheKey;

      const filtered = this.applyLocalFilters(entry.movies, minRating);
      this.moviesSubject.next(filtered);
      this.errorSubject.next(null);
      this.hasMoreSubject.next(this.currentPage < this.totalPages);
      return;
    }

    this.currentPage = 1;
    this.totalPages = 1;
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    this.hasMoreSubject.next(false);

    this.movieService.searchMovies(trimmedQuery, 1, year || undefined).pipe(
      tap(response => {
        this.totalPages = response.total_pages;
      }),
      map(response => response.results.map(mapMovieDTOToMovie)),
      tap(movies => {
        this.cache.set(cacheKey, {
          movies,
          currentPage: 1,
          totalPages: this.totalPages
        });
        this.lastCacheKey = cacheKey;
      }),
      map(movies => this.applyLocalFilters(movies, minRating)),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        this.moviesSubject.next([]);
        return of([]);
      }),
      tap(() => this.loadingSubject.next(false))
    ).subscribe(movies => {
      if (!this.errorSubject.value) {
        this.moviesSubject.next(movies);
        this.hasMoreSubject.next(this.currentPage < this.totalPages);
      }
    });
  }

  loadMore(): void {
    if (this.loadingMoreSubject.value || this.currentPage >= this.totalPages) {
      return;
    }

    const cacheKey = this.lastCacheKey;
    if (!cacheKey) return;

    this.loadingMoreSubject.next(true);
    const nextPage = this.currentPage + 1;

    this.movieService.searchMovies(this.currentQuery, nextPage, this.currentYear || undefined).pipe(
      map(response => response.results.map(mapMovieDTOToMovie)),
      tap(newMovies => {
        const cached = this.cache.get(cacheKey);
        const existing = cached ? cached.movies : [];
        const updated = [...existing, ...newMovies];

        this.cache.set(cacheKey, {
          movies: updated,
          currentPage: nextPage,
          totalPages: this.totalPages
        });
        this.currentPage = nextPage;
      }),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        return of([]);
      }),
      tap(() => this.loadingMoreSubject.next(false))
    ).subscribe(() => {
      const entry = this.cache.get(cacheKey);
      if (entry && !this.errorSubject.value) {
        const filtered = this.applyLocalFilters(entry.movies, this.currentMinRating);
        this.moviesSubject.next(filtered);
        this.hasMoreSubject.next(this.currentPage < this.totalPages);
      }
    });
  }

  private applyLocalFilters(movies: Movie[], minRating: number): Movie[] {
    if (!minRating) return movies;
    return movies.filter(m => m.rating >= minRating);
  }

  clearCache(): void {
    this.cache.clear();
    this.lastCacheKey = '';
    this.currentPage = 1;
    this.totalPages = 1;
  }
}
