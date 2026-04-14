import { NextResponse } from 'next/server';

interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json({ data, error: null }, { status });
}

export function errorResponse(error: ApiError, status: number) {
  return NextResponse.json({ data: null, error }, { status });
}

export function unauthorizedResponse() {
  return errorResponse({ code: 'UNAUTHORIZED', message: 'Authentication required' }, 401);
}

export function forbiddenResponse(message = 'You do not have permission') {
  return errorResponse({ code: 'FORBIDDEN', message }, 403);
}

export function notFoundResponse(message = 'Resource not found') {
  return errorResponse({ code: 'NOT_FOUND', message }, 404);
}

export function conflictResponse(code: string, message: string) {
  return errorResponse({ code, message }, 409);
}

export function validationErrorResponse(message: string, details?: Record<string, unknown>) {
  return errorResponse({ code: 'VALIDATION_ERROR', message, details }, 422);
}

export function pollClosedResponse() {
  return errorResponse({ code: 'POLL_CLOSED', message: 'This poll has closed' }, 410);
}
