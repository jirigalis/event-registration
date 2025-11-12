import { Routes } from '@angular/router';
import { EmailAuth } from './components/email-auth/email-auth';
import { RegistrationForm } from './components/registration-form/registration-form';

export const routes: Routes = [
    { path: '', component: EmailAuth },
    { path: 'prihlaska', component: RegistrationForm }
];
