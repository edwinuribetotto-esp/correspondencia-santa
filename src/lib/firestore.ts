import { Firestore, FieldValue } from "@google-cloud/firestore";

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-w62grz";

// Usa Application Default Credentials (ADC) automáticamente en local y Cloud Run.
export const db = new Firestore({
    projectId: PROJECT_ID,
});

export const serverTimestamp = () => FieldValue.serverTimestamp();