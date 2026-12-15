class AppError extends Error {
  constructor(message, statusCode, details = {}) {
    super(message);

    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

const fail = (res, code = 500, message = 'Internal Server Error', fields = {}) => res.status(code).json({ error: { message, fields } });

export {
  AppError,
  fail
};
