import { Observable, of, throwError } from 'rxjs';
import { AxiosError, type AxiosResponse } from 'axios';

export type HttpMockData = Record<string, { status?: number; body: unknown }>;

export class HttpServiceMock {
  constructor(private data: HttpMockData) {}

  get<T>(url: string) {
    return this.respond<T>('GET', url);
  }
  delete<T>(url: string) {
    return this.respond<T>('DELETE', url);
  }
  post<T>(url: string, _body?: unknown) {
    return this.respond<T>('POST', url);
  }
  put<T>(url: string, _body?: unknown) {
    return this.respond<T>('PUT', url);
  }
  patch<T>(url: string, _body?: unknown) {
    return this.respond<T>('PATCH', url);
  }

  private respond<T>(
    method: string,
    url: string,
  ): Observable<AxiosResponse<T>> {
    const key = `${method} ${url}`;
    const entry = this.data[key];
    if (!entry) throw new Error(`No HTTP mock for "${key}"`);

    const response = {
      data: structuredClone(entry.body) as T,
      status: entry.status ?? 200,
      statusText: '',
      headers: {},
      config: {},
    } as AxiosResponse<T>;

    // real axios rejects on 4xx/5xx, so the mock does too
    if (response.status >= 400) {
      return throwError(
        () =>
          new AxiosError(
            `Request failed with status ${response.status}`,
            undefined,
            undefined,
            undefined,
            response,
          ),
      );
    }
    return of(response);
  }
}
