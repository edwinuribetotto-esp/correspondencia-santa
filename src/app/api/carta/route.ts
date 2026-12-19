import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { CartaGuardada } from "@/lib/santa";
import { db, serverTimestamp } from "@/lib/firestore";

const MODELO_GEMINI = "gemini-3.8-flash";
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-w62grz";
const LOCATION = "global";

const ai = new GoogleGenAI({
  vertexai: true,
  project: PROJECT_ID,
  location: LOCATION,
});

const MAX_CARACTERES_CARTA = 500;

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "No pudimos leer tu carta. Verifica el formato de la solicitud." },
      { status: 400 }
    );
  }

  const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
  const ciudad = typeof body?.ciudad === "string" ? body.ciudad.trim() : "";
  const carta = typeof body?.carta === "string" ? body.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return NextResponse.json(
      { error: "Por favor completa tu nombre, tu ciudad y tu carta para Santa." },
      { status: 400 }
    );
  }

  if (carta.length > MAX_CARACTERES_CARTA) {
    return NextResponse.json(
      {
        error: `Tu carta no puede superar los ${MAX_CARACTERES_CARTA} caracteres.`,
      },
      { status: 400 }
    );
  }

  try {
    const aiResponse = await ai.models.generateContent({
      model: MODELO_GEMINI,
      contents: `Carta de ${nombre} desde ${ciudad}:\n"${carta}"`,
      config: {
        systemInstruction:
          "Eres Santa Claus respondiendo cartas navideñas desde el Polo Norte. " +
          "Responde siempre en español con un tono cálido, alegre, mágico y cercano. " +
          "Dirígete a la persona por su nombre, menciona su ciudad con un guiño festivo o imaginario (sin afirmar el clima real si no estás seguro) y haz referencia específica a lo que escribió en su carta. " +
          "Incluye algún detalle entrañable del taller, los elfos o Rodolfo el reno. " +
          "Escribe uno o dos párrafos breves (máximo 130 palabras) y, tras una línea en blanco, añade una sola línea final con este formato exacto: " +
          "P.D.: [reto amable para antes de Navidad] | Estado del trineo: [estado breve del taller].",
      },
    });

    const respuesta = aiResponse.text?.trim();
    if (!respuesta) {
      return NextResponse.json(
        { error: "Santa no pudo redactar su respuesta en este momento. Inténtalo de nuevo." },
        { status: 502 }
      );
    }

    let id = crypto.randomUUID();

    // Guardado en Firestore: si falla, registramos el error pero igual respondemos al usuario.
    try {
      const docRef = await db.collection("cartas").add({
        nombre,
        ciudad,
        carta,
        respuesta,
        createdAt: serverTimestamp(),
      });
      id = docRef.id;
    } catch (firestoreErr) {
      console.error("Error al guardar la carta en Firestore:", firestoreErr);
    }

    const nuevaCarta: CartaGuardada = {
      id,
      nombre,
      ciudad,
      carta,
      respuesta,
      fecha: new Date().toISOString(),
    };

    return NextResponse.json({ respuesta, carta: nuevaCarta }, { status: 201 });
  } catch (err) {
    console.error("Error al generar respuesta de Santa con @google/genai:", err);
    return NextResponse.json(
      { error: "No pudimos conectar con el taller de Santa. Inténtalo de nuevo." },
      { status: 500 }
    );
  }
}