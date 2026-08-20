import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../tokens/config.token';
import { MovieDetailsDTO, MovieSearchResponseDTO } from '../../models/movie.model';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);

  searchMovies(query: string, page: number = 1, year?: string): Observable<MovieSearchResponseDTO> {
    let params = new HttpParams()
      .set('query', query)
      .set('page', page.toString())
      .set('include_adult', 'false');

    if (year) {
      params = params.set('primary_release_year', year);
    }

    return this.http.get<MovieSearchResponseDTO>(`${this.config.apiUrl}/search/movie`, { params });
  }

  getMovieDetails(id: number): Observable<MovieDetailsDTO> {
    const params = new HttpParams().set('append_to_response', 'credits,recommendations');
    return this.http.get<MovieDetailsDTO>(`${this.config.apiUrl}/movie/${id}`, { params });
  }
}
