import type { Metadata } from 'next';
import { DataRequestForm } from '@/components/DataRequestForm';
import { LegalShell } from '@/components/LegalShell';

export const metadata: Metadata = {
  title: 'Request Data Deletion',
};

export default function DataRequestPage() {
  return (
    <LegalShell
      title="Data & Deletion Request"
      updatedLabel="Delete, access, or correct your information"
    >
      <p>
        Use this form to ask TRIBE to delete your application, RSVP, or contact details,
        send you a copy of what we hold, or correct an entry. Our team handles requests
        personally through the admin dashboard.
      </p>
      <DataRequestForm />
    </LegalShell>
  );
}
