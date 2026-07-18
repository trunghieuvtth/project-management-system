import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

/**
 * Logging interceptor - logs request/response for debugging
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;
    const user = request.user;

    console.log(`[REQUEST] ${method} ${url} - User: ${user?.email || 'anonymous'}`);

    const now = Date.now();
    return next.handle().pipe(
      map(data => {
        console.log(`[RESPONSE] ${method} ${url} - ${Date.now() - now}ms`);
        return data;
      }),
    );
  }
}
