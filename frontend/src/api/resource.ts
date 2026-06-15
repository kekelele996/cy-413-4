import type { Resource, ResourceRecommendResult } from '../types';
import { request } from '../utils/request';

export function getResources(params?: { type?: string }) {
  const search = new URLSearchParams();
  if (params?.type) search.set('type', params.type);
  return request<Resource[]>(`/resources${search.size ? `?${search}` : ''}`);
}

export function getResource(id: number) {
  return request<Resource>(`/resources/${id}`);
}

export function getRecommendedResources(limit?: number) {
  const search = new URLSearchParams();
  if (limit) search.set('limit', String(limit));
  return request<ResourceRecommendResult>(`/resources/recommend${search.size ? `?${search}` : ''}`);
}

export function createResource(payload: Partial<Resource>) {
  return request<Resource>('/resources', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateResource(id: number, payload: Partial<Resource>) {
  return request<Resource>(`/resources/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteResource(id: number) {
  return request<{ message: string }>(`/resources/${id}`, {
    method: 'DELETE',
  });
}
