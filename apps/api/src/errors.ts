import type { ErrorRequestHandler } from 'express';
import { ZodError, prettifyError } from 'zod';

/** An error whose message is safe to show to the caller. */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Express's body parser reports bad requests as errors carrying a 4xx status. */
const isBodyParserError = (error: unknown): error is Error & { status: number } =>
  error instanceof Error &&
  'status' in error &&
  typeof error.status === 'number' &&
  error.status >= 400 &&
  error.status < 500;

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof ZodError) {
    res.status(400).json({ error: prettifyError(error) });
  } else if (error instanceof HttpError || isBodyParserError(error)) {
    res.status(error.status).json({ error: error.message });
  } else {
    console.error(error);
    res.status(500).json({ error: 'Something went wrong' });
  }
};
