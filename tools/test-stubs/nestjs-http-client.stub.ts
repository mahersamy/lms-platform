/**
 * Jest stub for @nestjs/http-client (ships as ESM "type": "module").
 * Mirrors its public decorators, module factories, HttpClient, and error types.
 */
const { Inject } = require('@nestjs/common');

const HTTP_CLIENT_MODULE_OPTIONS = Symbol('HTTP_CLIENT_MODULE_OPTIONS');

function getHttpClientToken(name) {
  return name ? `HTTP_CLIENT_${name}` : HttpClient;
}

function InjectHttpClient(name) {
  return Inject(getHttpClientToken(name));
}

class HttpClientError extends Error {
  constructor(message) {
    super(message);
    this.name = new.target.name;
  }
}

class HttpResponseError extends HttpClientError {
  constructor(init) {
    super(`HTTP ${init.status} ${init.statusText ?? ''}`.trim());
    this.method = init.method;
    this.url = init.url;
    this.status = init.status;
    this.statusText = init.statusText ?? '';
    this.headers = init.headers ?? new Headers();
    this.body = init.body;
  }
}

class HttpTimeoutError extends HttpClientError {
  constructor(init = {}) {
    super('Request timed out');
    this.method = init.method;
    this.url = init.url;
    this.timeoutMs = init.timeoutMs;
  }
}

class HttpNetworkError extends HttpClientError {
  constructor(init) {
    super(`Network error for ${init.method} ${init.url}`);
    this.method = init.method;
    this.url = init.url;
    this.cause = init.cause;
  }
}

class HttpParseError extends HttpClientError {}

class HttpClient {
  async request() {
    throw new Error('HttpClient stub called without mock implementation');
  }
  async get(url, options) { return this.request(url, { ...options, method: 'GET' }); }
  async post(url, options) { return this.request(url, { ...options, method: 'POST' }); }
  async put(url, options) { return this.request(url, { ...options, method: 'PUT' }); }
  async patch(url, options) { return this.request(url, { ...options, method: 'PATCH' }); }
  async delete(url, options) { return this.request(url, { ...options, method: 'DELETE' }); }
}

class HttpClientModule {
  static forRoot(options = {}) {
    return {
      global: true,
      module: HttpClientModule,
      providers: [{ provide: HTTP_CLIENT_MODULE_OPTIONS, useValue: options }],
      exports: [HTTP_CLIENT_MODULE_OPTIONS],
    };
  }

  static register(options = {}) {
    const token = getHttpClientToken(options.name);
    return {
      global: Boolean(options.isGlobal),
      module: HttpClientModule,
      providers: [{ provide: token, useValue: new HttpClient() }],
      exports: [token],
    };
  }

  static registerAsync(options = {}) {
    const token = getHttpClientToken(options.name);
    return {
      global: Boolean(options.isGlobal),
      module: HttpClientModule,
      imports: options.imports || [],
      providers: [
        {
          provide: token,
          useFactory: async (...args) => {
            if (options.useFactory) {
              await options.useFactory(...args);
            }
            return new HttpClient();
          },
          inject: options.inject || [],
        },
      ],
      exports: [token],
    };
  }
}

module.exports = {
  HttpClientModule,
  HttpClient,
  InjectHttpClient,
  getHttpClientToken,
  HTTP_CLIENT_MODULE_OPTIONS,
  HttpClientError,
  HttpResponseError,
  HttpTimeoutError,
  HttpNetworkError,
  HttpParseError,
};
