/**
 * @fileOverview Defines simplified, HL7 FHIR-inspired data structures for patient and condition information.
 * These interfaces provide a blueprint for creating FHIR-compatible resources.
 * NOTE: These are not complete FHIR resources but simplified versions for demonstration.
 */

/**
 * Represents a FHIR-like Identifier.
 * @see https://www.hl7.org/fhir/identifier.html
 */
export interface Identifier {
  system?: string; // e.g., 'urn:ietf:rfc:3986'
  value: string;   // The unique value of the identifier
}

/**
 * Represents a FHIR-like HumanName.
 * @see https://www.hl7.org/fhir/humanname.html
 */
export interface HumanName {
  use?: 'official' | 'usual' | 'nickname';
  text: string; // The full name as a single string
}

/**
 * Represents a FHIR-like ContactPoint for email, phone, etc.
 * @see https://www.hl7.org/fhir/contactpoint.html
 */
export interface ContactPoint {
  system: 'phone' | 'email';
  value: string;
  use?: 'home' | 'work' | 'mobile';
}

/**
 * A simplified representation of a FHIR Patient resource.
 * @see https://www.hl7.org/fhir/patient.html
 */
export interface Patient {
  resourceType: 'Patient';
  id: string;
  identifier?: Identifier[];
  name?: HumanName[];
  telecom?: ContactPoint[];
  active?: boolean;
}

/**
 * A simplified representation of a FHIR Condition resource.
 * @see https://www.hl7.org/fhir/condition.html
 */
export interface Condition {
  resourceType: 'Condition';
  id: string;
  subject: {
    reference: string; // e.g., 'Patient/user1'
    display: string;   // e.g., 'Alex Johnson'
  };
  code: {
    text: string; // The name of the condition, e.g., 'Left Ankle Sprain'
  };
  onsetDateTime?: string; // ISO 8601 date string
  recordedDate?: string;  // ISO 8601 date string
}
