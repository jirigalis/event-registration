import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class EmailService {
    private http = inject(HttpClient);
    private readonly API_URL = environment.apiUrl;

    submitEmail(email: string) {
        return this.http.post(`${this.API_URL}/event/send-code`, { email });
    }
}
