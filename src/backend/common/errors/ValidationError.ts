import { AppError } from './AppError.ts';

export interface FieldValidationError {
  field: string;
  message: string;
}

export class ValidationError extends AppError {
  readonly errors: FieldValidationError[];

  constructor(message: string, errors: FieldValidationError[]) {
    super(message, 400);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}
