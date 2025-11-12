import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmailService } from '../../services/email-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { LogoCard } from '../logo-card/logo-card';

@Component({
  selector: 'app-email-auth',
    imports: [
        MatCardModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatIconModule,
        LogoCard,

    ],
  templateUrl: './email-auth.html',
  styleUrl: './email-auth.css',
})
export class EmailAuth {
    private destroyRef = inject(DestroyRef);

    emailForm = new FormGroup({
        email: new FormControl('', [Validators.required, Validators.email]),
    });

    isSubmitting = signal(false);
    emailSent = signal(false);
    errorMessage = signal<string | null>(null);

    constructor(private emailService: EmailService) { }

    submitForm() {
        this.errorMessage.set('');
        if (this.emailForm.invalid) {
            this.errorMessage.set('Please enter a valid email address.');
            return;
        }

        const email = this.emailForm.value.email!;
        this.isSubmitting.set(true);

        this.emailService.submitEmail(email)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe({
                next: (res: any) => {
                    if (res.success !== true) {
                        this.errorMessage.set('Při odesílání emailu došlo k chybě. Zkuste to prosím později.');
                        this.isSubmitting.set(false);
                        return;
                    }
                    this.emailSent.set(true);
                    this.isSubmitting.set(false);
                },
                error: (err) => {
                    this.errorMessage.set('Při odesílání emailu došlo k chybě. Zkuste to prosím později.');
                    this.isSubmitting.set(false);
                }
            });
    }

    backToEmail() {
        this.emailSent.set(false);
        this.emailForm.reset();
        this.emailForm.markAsPristine();
    }
}
