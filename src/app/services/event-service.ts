import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Event {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    description: string;
    openRegistration: 0 | 1;
}

export interface VerifiedToken {
    email: string;
    events: VerifiedTokenEvent[];
    children: VerifiedTokenChild[];
}

export interface VerifiedTokenEvent {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    members: VerifiedTokenChild[];
}

export interface VerifiedTokenChild {
    id: number;
    name: string;
    isRegistered?: boolean;
}

@Injectable({
    providedIn: 'root',
})
export class EventService {
    private readonly API_URL = environment.apiUrl + '/event';

    private readonly http: HttpClient = inject(HttpClient);

    getEvents(): Observable<Event[]> {
        return this.http.get<Event[]>(`${this.API_URL}/open`);
    }

    verifyToken(token: string): Observable<VerifiedToken> {
        return this.http.post<VerifiedToken>(`${this.API_URL}/verify-token`,{ token });
    }

    registerChildToEvent(token: string, eventId: number, childId: number): Observable<any> {
        return this.http.post<any>(`${this.API_URL}/register`, {
            token,
            eventId,
            childId,
        });
    }

    registerByEmail(eventId: number, token: string, childName: string, email: string): Observable<any> {
        return this.http.post<any>(`${this.API_URL}/register-by-email`, {
            eventId,
            token,
            childName,
            email,
        });
    }
}
