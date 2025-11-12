import { Component, inject, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButton } from '@angular/material/button';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { EventService, VerifiedToken } from '../../services/event-service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatInputModule } from '@angular/material/input';
import { LogoCard } from '../logo-card/logo-card';

@Component({
  selector: 'app-registration-form',
    imports: [
        MatCardModule,
        MatButton,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
        MatSelectModule,
        MatProgressSpinnerModule,
        RouterLink,
        MatTooltipModule,
        LogoCard,
    ],
  templateUrl: './registration-form.html',
  styleUrl: './registration-form.css',
})
export class RegistrationForm implements OnInit {
    private eventService = inject(EventService);
    private route = inject(ActivatedRoute);
    private fb = inject(FormBuilder);
    private snack = inject(MatSnackBar);
    private router = inject(Router);

    token = '';
    isLoading = signal(true);
    isInvalid = signal(false);
    isVerified = signal(false);
    noEvents = signal(false);
    data = signal<VerifiedToken | null>(null);

    form = this.fb.nonNullable.group({
        eventId: [undefined as number | undefined, Validators.required],
        childId: [undefined as number | undefined, Validators.required],
        childName: ['']
    });

    ngOnInit() {
        this.token = this.route.snapshot.queryParamMap.get('token') || '';
        this.isLoading.set(true);

        if (!this.token) {
            this.isInvalid.set(true);
            this.isLoading.set(false);
            return;
        }

        if (this.data() && this.data()!.events.length === 0) {
            this.noEvents.set(true);
            this.isLoading.set(false);
            return;
        }

        this.eventService.verifyToken(this.token).subscribe({
            next: (res: VerifiedToken) => {
                this.data.set(res);
                this.form.get('eventId')?.setValue(res.events[0]?.id);

                if (res.children.length > 0) {
                    const unregisteredMemberIndex = this.getFirstUnregisteredMemberIndex(res.events[0]?.id);
                    if (unregisteredMemberIndex !== null) {
                        this.form.get('childId')?.setValue(res.children[unregisteredMemberIndex]?.id);
                    }
                } else {
                    this.form.get('childId')?.clearValidators();
                    this.form.get('childId')?.updateValueAndValidity();
                    this.form.get('childName')?.setValidators([Validators.required]);
                }
                this.isLoading.set(false);
            },
            error: () => {
                this.isInvalid.set(true);
                this.isLoading.set(false);
            }
        });
    }

    get eventId() {
        return this.form.get('eventId');
    }

    get childId() {
        return this.form.get('childId');
    }

    get childName() {
        return this.form.get('childName');
    }

    submitForm() {
        if (this.form.invalid || !this.eventId?.value || (!this.childId?.value && this.childName?.value === '')) {
            this.form.controls.childId.setValue(undefined);
            this.form.controls.childName.setValue('');
            return;
        }

        this.isLoading.set(true);

        if (!this.childId?.value && this.childName?.value !== '') {
            // sanitize child name
            const sanitizedChildName = this.childName!.value!.trim().replace(/\s+/g, ' ');
            this.eventService.registerByEmail(this.eventId!.value as number, this.token, sanitizedChildName, this.data()!.email).subscribe({
                next: (res: any) => {
                    this.isLoading.set(false);
                    this.isVerified.set(true);
                    this.childName!.setValue('');
                    this.childName!.setErrors(null);
                    this.openSuccessSnack();
                },
                error: () => {
                    this.openFailSnack();
                    this.isLoading.set(false);
                },
            });
        } else {
            const payload = {
                token: this.token,
                eventId: Number(this.form.value.eventId),
                childId: Number(this.form.value.childId),
            };

            this.eventService.registerChildToEvent(payload.token, payload.eventId, payload.childId).subscribe({
                next: () => {
                    this.isVerified.set(true);
                    this.isLoading.set(false);
                    this.openSuccessSnack();

                    // mark the child as registered in the local data
                    const updatedData = this.data();
                    if (updatedData) {
                        const event = updatedData.events.find(e => e.id === payload.eventId);
                        const child = updatedData.children.find(c => c.id === payload.childId);
                        if (event && child) {
                            event.members.push(child);
                        }
                        this.data.set(updatedData);
                    }

                    // clear the selection of the registered child
                    const childIdControl = this.form.controls.childId;
                    childIdControl.setValue(undefined);
                    childIdControl.setErrors(null);
                },
                error: () => {
                    this.openFailSnack();
                    this.isLoading.set(false);
                },
            });
        }
    }

    private openFailSnack() {
        this.openSnackBar('Nepodařilo se zaregistrovat dítě na akci. Zadali jste jméno správně?');
    }

    private openSuccessSnack() {
        this.openSnackBar('Dítě bylo úspěšně zaregistrováno na akci.');
    }

    private openSnackBar(message: string) {
        this.snack.open(message, 'Zavřít', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
        });
    }

    getEventDisplayName(event: any): string {
        if (event.startDate === event.endDate) {
            return `${event.name} (${new Date(event.startDate).toLocaleDateString()})`;
        }
        return `${event.name} (${new Date(event.startDate).toLocaleDateString()} - ${new Date(event.endDate).toLocaleDateString()})`;
    }

    checkMemberAlreadyRegistered(eventId: number | undefined, memberId: number) {
        if (!eventId) return false;
        return this.data()!.events.some(event => event.id === eventId && event.members.some(member => member.id === memberId));
    }

    backToEmail() {
        this.router.navigate(['']);
    }

    private getFirstUnregisteredMemberIndex(eventId: number | undefined): number | null {
        if (eventId === undefined) {
            return null;
        }
        const event = this.data()!.events.find(e => e.id === eventId);
        if (!event) {
            return null;
        }
        for (let i = 0; i < this.data()!.children.length; i++) {
            const child = this.data()!.children[i];
            const isRegistered = event.members.some(member => member.id === child.id);
            if (!isRegistered) {
                return i;
            }
        }
        return null;
    }
}
