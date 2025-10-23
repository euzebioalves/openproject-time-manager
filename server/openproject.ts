/**
 * Módulo de integração com a API do OpenProject
 */

export interface OpenProjectProject {
  id: number;
  identifier: string;
  name: string;
  active: boolean;
}

export interface OpenProjectWorkPackage {
  id: number;
  subject: string;
  _links: {
    project: {
      href: string;
      title: string;
    };
  };
}

export interface OpenProjectActivity {
  id: number;
  name: string;
}

export interface OpenProjectCustomOption {
  id: number;
  value: string;
}

export interface OpenProjectUser {
  id: number;
  name: string;
  email: string;
}

export interface CreateTimeEntryPayload {
  spentOn: string; // YYYY-MM-DD
  hours: string; // ISO 8601 duration (PT1H30M)
  comment?: {
    raw: string;
  };
  _links: {
    workPackage: {
      href: string;
    };
    activity?: {
      href: string;
    };
  };
}

export class OpenProjectAPI {
  private baseUrl: string;
  private apiToken: string;

  constructor(baseUrl: string, apiToken: string) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.apiToken = apiToken;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Authorization': `Basic ${Buffer.from(`apikey:${this.apiToken}`).toString('base64')}`,
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenProject API error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  async getCurrentUser(): Promise<OpenProjectUser> {
    return this.request<OpenProjectUser>('/api/v3/users/me');
  }

  async getProjects(): Promise<{ _embedded: { elements: OpenProjectProject[] } }> {
    return this.request('/api/v3/projects');
  }

  async getWorkPackages(projectId: number, pageSize: number = 20, offset: number = 0): Promise<{ _embedded: { elements: OpenProjectWorkPackage[] }, total: number }> {
    return this.request(`/api/v3/projects/${projectId}/work_packages?pageSize=${pageSize}&offset=${offset}`);
  }

  async getAllWorkPackages(projectId: number): Promise<OpenProjectWorkPackage[]> {
    let allWorkPackages: OpenProjectWorkPackage[] = [];
    let offset = 0;
    const pageSize = 100;
    let hasMore = true;

    while (hasMore) {
      const result = await this.getWorkPackages(projectId, pageSize, offset);
      allWorkPackages = allWorkPackages.concat(result._embedded.elements);
      
      offset += pageSize;
      hasMore = result._embedded.elements.length === pageSize;
    }

    return allWorkPackages;
  }

  async searchWorkPackages(query: string): Promise<{ _embedded: { elements: OpenProjectWorkPackage[] } }> {
    const encodedQuery = encodeURIComponent(query);
    return this.request(`/api/v3/work_packages?filters=[{"subject":{"operator":"~","values":["${encodedQuery}"]}}]`);
  }

  async getCustomOptions(): Promise<{ _embedded: { elements: OpenProjectCustomOption[] } }> {
    // Nota: A API do OpenProject pode não ter um endpoint direto para listar todas as custom options
    // Este é um placeholder que pode precisar ser ajustado
    return this.request('/api/v3/custom_options');
  }

  async getCustomOption(id: number): Promise<OpenProjectCustomOption> {
    return this.request(`/api/v3/custom_options/${id}`);
  }

  async createTimeEntry(payload: CreateTimeEntryPayload): Promise<any> {
    return this.request('/api/v3/time_entries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getTimeEntries(userId?: number): Promise<{ _embedded: { elements: any[] } }> {
    let endpoint = '/api/v3/time_entries';
    if (userId) {
      endpoint += `?filters=[{"user":{"operator":"=","values":["${userId}"]}}]`;
    }
    return this.request(endpoint);
  }

  async deleteTimeEntry(id: number): Promise<void> {
    await this.request(`/api/v3/time_entries/${id}`, {
      method: 'DELETE',
    });
  }
}

/**
 * Converte horas decimais para formato ISO 8601 duration
 * Exemplos:
 * - 1.5 -> PT1H30M
 * - 0.33 -> PT20M
 * - 2.0 -> PT2H
 */
export function decimalHoursToISO8601(decimalHours: number): string {
  const totalMinutes = Math.round(decimalHours * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `PT${hours}H${minutes}M`;
  } else if (hours > 0) {
    return `PT${hours}H`;
  } else {
    return `PT${minutes}M`;
  }
}

/**
 * Converte formato ISO 8601 duration para horas decimais
 * Exemplos:
 * - PT1H30M -> 1.5
 * - PT20M -> 0.33
 * - PT2H -> 2.0
 */
export function iso8601ToDecimalHours(duration: string): number {
  const hoursMatch = duration.match(/(\d+)H/);
  const minutesMatch = duration.match(/(\d+)M/);

  const hours = hoursMatch ? parseInt(hoursMatch[1], 10) : 0;
  const minutes = minutesMatch ? parseInt(minutesMatch[1], 10) : 0;

  return hours + minutes / 60;
}

/**
 * Calcula a duração entre duas datas em formato ISO 8601
 */
export function calculateDuration(startTime: Date, endTime: Date): string {
  const diffMs = endTime.getTime() - startTime.getTime();
  const diffMinutes = Math.round(diffMs / 60000);
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `PT${hours}H${minutes}M`;
  } else if (hours > 0) {
    return `PT${hours}H`;
  } else {
    return `PT${minutes}M`;
  }
}

