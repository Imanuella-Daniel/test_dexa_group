import {
  ArgumentsHost,
  Catch,
  HttpException,
  HttpStatus,
  RpcExceptionFilter,
} from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { catchError, lastValueFrom, Observable, throwError } from 'rxjs';

export interface SerializedRpcError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

@Catch()
export class HttpToRpcExceptionFilter implements RpcExceptionFilter {
  catch(exception: unknown, _host: ArgumentsHost): Observable<never> {
    if (exception instanceof RpcException) {
      return throwError(() => exception.getError());
    }

    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const statusCode = exception.getStatus();
      const payload: SerializedRpcError =
        typeof response === 'object' && response !== null
          ? {
              statusCode,
              message:
                (response as { message?: string | string[] }).message ??
                exception.message,
              error: (response as { error?: string }).error,
            }
          : { statusCode, message: String(response) };

      return throwError(() => payload);
    }

    const fallback: SerializedRpcError = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message:
        exception instanceof Error
          ? exception.message
          : 'Internal microservice error',
    };
    return throwError(() => fallback);
  }
}

function extractRpcError(err: unknown): SerializedRpcError | null {
  if (!err || typeof err !== 'object') {
    return null;
  }

  const candidate =
    'error' in err &&
    err.error &&
    typeof err.error === 'object' &&
    'statusCode' in err.error
      ? (err.error as SerializedRpcError)
      : (err as SerializedRpcError);

  if (typeof candidate.statusCode === 'number' && candidate.message) {
    return candidate;
  }
  return null;
}

export async function sendToMicroservice<TResponse, TPayload = unknown>(
  client: ClientProxy,
  pattern: Record<string, string>,
  payload: TPayload,
): Promise<TResponse> {
  return lastValueFrom(
    client.send<TResponse, TPayload>(pattern, payload).pipe(
      catchError((err: unknown) => {
        const rpcError = extractRpcError(err);
        if (rpcError) {
          return throwError(
            () =>
              new HttpException(
                {
                  statusCode: rpcError.statusCode,
                  message: rpcError.message,
                  error: rpcError.error,
                },
                rpcError.statusCode,
              ),
          );
        }
        return throwError(() => err);
      }),
    ),
  );
}
