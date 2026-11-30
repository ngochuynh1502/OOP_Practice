import type { APIRequestContext, APIResponse } from '@playwright/test';
import {
  Login_API_URL,
  GenerateToken_API_URL
} from '../constants/url';

export type LoginResponse = {
  userId: string;
};

export type GenerateTokenResponse = {
  token: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isLoginResponse(value: unknown): value is LoginResponse {
  return isRecord(value) && typeof value.userId === 'string' && value.userId.length > 0;
}

function isGenerateTokenResponse(value: unknown): value is GenerateTokenResponse {
  return isRecord(value) && typeof value.token === 'string' && value.token.length > 0;
}

export class AuthApi {

  constructor(
    private readonly request: APIRequestContext
  ) { }

  async login(
    username: string,
    password: string
  ): Promise<LoginResponse> {

    const response =
      await this.request.post(
        Login_API_URL,
        {
          data: {
            userName: username,
            password
          }
        }
      );

    return this.readValidatedResponse(response, 'Login', isLoginResponse);
  }

  async generateToken(
    username: string,
    password: string
  ): Promise<GenerateTokenResponse> {

    const response =
      await this.request.post(
        GenerateToken_API_URL,
        {
          data: {
            userName: username,
            password
          }
        }
      );

    return this.readValidatedResponse(response, 'Generate token', isGenerateTokenResponse);
  }

  private async readValidatedResponse<T>(
    response: APIResponse,
    operation: string,
    isExpectedResponse: (value: unknown) => value is T
  ): Promise<T> {
    if (!response.ok()) {
      const responseBody = await response.text();
      const details = responseBody ? `: ${responseBody}` : '';
      throw new Error(`${operation} API failed with HTTP ${response.status()}${details}`);
    }

    const body: unknown = await response.json();
    if (!isExpectedResponse(body)) {
      throw new Error(`${operation} API returned an invalid response body.`);
    }

    return body;
  }
}
