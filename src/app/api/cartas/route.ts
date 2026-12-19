import { NextResponse } from "next/server";
import { db } from "@/lib/firestore";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const snapshot = await db
            .collection("cartas")
            .orderBy("createdAt", "desc")
            .limit(20)
            .get();

        const cartas = snapshot.docs.map((doc) => {
            const data = doc.data();
            const createdAt =
                data.createdAt && typeof data.createdAt.toDate === "function"
                    ? data.createdAt.toDate().toISOString()
                    : null;

            return {
                id: doc.id,
                nombre: data.nombre ?? "",
                ciudad: data.ciudad ?? "",
                respuesta: data.respuesta ?? "",
                createdAt,
            };
        });

        return NextResponse.json({ cartas });
    } catch (err) {
        console.error("Error al consultar cartas en Firestore:", err);
        return NextResponse.json(
            { error: "No pudimos cargar las cartas recientes en este momento." },
            { status: 500 }
        );
    }
}