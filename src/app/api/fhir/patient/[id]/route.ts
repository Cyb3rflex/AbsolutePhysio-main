/**
 * @fileOverview Mock FHIR Patient API Endpoint
 *
 * IMPORTANT: This is a mock API endpoint for demonstration purposes only.
 * It uses static data and does NOT include authentication, authorization,
 * or any other security measures required for handling real patient data.
 * A production implementation would require a secure backend with proper
 * database connections and adherence to security standards like SMART on FHIR.
 */

import { NextResponse } from 'next/server';
import type { Patient } from '@/types/fhir';
import type { NewUserRequest } from '@/types';

// Mock data copied from the admin user management page for self-containment.
// In a real application, this would query a secure database.
const MOCK_USERS_FOR_API: Pick<NewUserRequest, 'id' | 'displayName' | 'email' | 'status'>[] = [
  { id: "req1", displayName: "Alice Wonderland", email: "alice@example.com", status: "pending" },
  { id: "req2", displayName: "Bob The Builder", email: "bob@example.com", status: "pending" },
  { id: "req3", displayName: "Charlie Brown", email: "charlie@example.com", status: "approved" },
  { id: "req4", displayName: "Diana Prince", email: "diana@example.com", status: "denied" },
];

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const userId = params.id;

  // Find the mock user by ID
  const user = MOCK_USERS_FOR_API.find(u => u.id === userId);

  if (!user) {
    return new NextResponse(
      JSON.stringify({
        error: "Patient not found",
        message: `No patient found with ID: ${userId}`
      }),
      {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // Transform the mock user data into a simplified FHIR-like Patient resource
  const fhirPatient: Patient = {
    resourceType: 'Patient',
    id: user.id,
    identifier: [
      {
        system: 'urn:example:user-id',
        value: user.id,
      }
    ],
    name: [
      {
        use: 'official',
        text: user.displayName,
      }
    ],
    telecom: [
      {
        system: 'email',
        value: user.email,
        use: 'work', // Assuming work email for this context
      }
    ],
    active: user.status === 'approved',
  };

  return NextResponse.json(fhirPatient);
}
