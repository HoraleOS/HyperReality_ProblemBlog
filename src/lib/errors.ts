export class AppError extends Error {
  public readonly code: string;
  public readonly status: number;

  constructor(message: string, code = 'INTERNAL_ERROR', status = 500) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.status = status;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export class CmsError extends AppError {
  constructor(message: string, code = 'CMS_FETCH_FAILURE', status = 502) {
    super(message, code, status);
  }
}

export class Scene3DError extends AppError {
  constructor(message: string, code = 'THREE_RENDER_FAILURE', status = 500) {
    super(message, code, status);
  }
}

export class LocaleError extends AppError {
  constructor(message: string, code = 'LOCALE_NOT_SUPPORTED', status = 404) {
    super(message, code, status);
  }
}
