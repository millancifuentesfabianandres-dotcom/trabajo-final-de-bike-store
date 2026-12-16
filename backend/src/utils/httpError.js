/**
 * Error con código HTTP. Los services lo lanzan y el errorHandler lo responde.
 * `errors` es opcional: { campo: 'mensaje' } para mostrar errores por campo.
 */
class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

module.exports = HttpError;
