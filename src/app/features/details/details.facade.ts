import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { MovieService } from '../../core/services/movie.service';
import { MovieDetails, mapMovieDetailsDTOToMovieDetails } from '../../models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class DetailsFacade {
  private readonly movieService = inject(MovieService);
  private readonly cache = new Map<number, MovieDetails>();

  private readonly movieSubject = new BehaviorSubject<MovieDetails | null>(null);
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  private readonly errorSubject = new BehaviorSubject<string | null>(null);

  readonly movie$: Observable<MovieDetails | null> = this.movieSubject.asObservable();
  readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();
  readonly error$: Observable<string | null> = this.errorSubject.asObservable();


  loadMovieDetails(id: number): void {
    if (this.cache.has(id)) {
      const cached = this.cache.get(id) || null;
      this.movieSubject.next(cached);
      this.errorSubject.next(null);
      this.loadingSubject.next(false);
      return;
    }

    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    this.movieSubject.next(null);

    this.movieService.getMovieDetails(id).pipe(
      map(mapMovieDetailsDTOToMovieDetails),
      tap(details => {
        this.cache.set(id, details);
      }),
      catchError((error: Error) => {
        this.errorSubject.next(error.message);
        this.movieSubject.next(null);
        return of(null);
      }),
      tap(() => this.loadingSubject.next(false))
    ).subscribe(details => {
      if (details && !this.errorSubject.value) {
        this.movieSubject.next(details);
      }
    });
  }

  clearCache(): void {
    this.cache.clear();
  }
}
