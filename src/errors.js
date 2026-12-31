export class OrbistatsError extends Error {
  constructor(message, options = {}) {
    super(message, options);
    this.name = new.target.name;
  }
}
export class OrbistatsConfigurationError extends OrbistatsError {}
export class OrbistatsTimeoutError extends OrbistatsError {}
export class OrbistatsNetworkError extends OrbistatsError {}
export class OrbistatsResponseError extends OrbistatsError {
  constructor(message, { status, contentType, body, cause } = {}) {
    super(message, { cause });
    this.status = status;
    this.contentType = contentType;
    this.body = body;
  }
}
export class OrbistatsHttpError extends OrbistatsError {
  constructor(message, { status, headers, body, url } = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
    this.body = body;
    this.url = url;
  }
}
