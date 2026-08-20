import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Movie } from '../../models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class WatchlistService {
  private readonly storageKey = 'movie_watchlist';
  private readonly watchlistSubject = new BehaviorSubject<Movie[]>([]);

  readonly watchlist$: Observable<Movie[]> = this.watchlistSubject.asObservable();

  constructor() {
    this.loadWatchlist();
  }

  private loadWatchlist(): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(this.storageKey);
        if (stored) {
          const parsed = JSON.parse(stored) as Movie[];
          if (Array.isArray(parsed)) {
            this.watchlistSubject.next(parsed);
            return;
          }
        }
      }
    } catch (error) {
      console.warn('Error reading watchlist from localStorage:', error);
    }
    this.watchlistSubject.next([]);
  }

  private saveWatchlist(list: Movie[]): void {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(this.storageKey, JSON.stringify(list));
      }
    } catch (error) {
      console.warn('Error writing watchlist to localStorage:', error);
    }
    this.watchlistSubject.next(list);
  }

  addToWatchlist(movie: Movie): void {
    const current = this.watchlistSubject.value;
    if (!current.some(m => m.id === movie.id)) {
      this.saveWatchlist([...current, movie]);
    }
  }

  removeFromWatchlist(movieId: number): void {
    const current = this.watchlistSubject.value;
    this.saveWatchlist(current.filter(m => m.id !== movieId));
  }

  isWatchlisted(movieId: number): Observable<boolean> {
    return this.watchlist$.pipe(
      map(list => list.some(m => m.id === movieId))
    );
  }

  getWatchlistCount(): Observable< number > {
    return this.watchlist$.pipe(
      map(list => list.length)
    );
  }
}
