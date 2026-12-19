"use client";

import { FormEvent, useEffect, useState } from "react";
import type { CartaGuardada } from "@/lib/santa";

const MAX_CARACTERES = 500;

const SUGERENCIAS_RAPIDAS = [
  "Este año me porté muy bien y ayudé mucho en casa.",
  "Deseo mucha salud, alegría y unión para toda mi familia.",
  "¿Podrías saludar a Rodolfo y a los elfos de mi parte?",
  "Dejaré leche tibia y galletas junto al árbol de Navidad.",
];

type TabActiva = "postal" | "recientes";

type CartaReciente = {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
};

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [tabActiva, setTabActiva] = useState<TabActiva>("postal");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postalActual, setPostalActual] = useState<CartaGuardada | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaReciente[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);

  useEffect(() => {
    let activo = true;

    async function cargarCartasRecientes() {
      try {
        const res = await fetch("/api/cartas");
        if (!res.ok) return;
        const data = await res.json();
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    cargarCartasRecientes();
    return () => {
      activo = false;
    };
  }, []);

  const agregarSugerencia = (texto: string) => {
    setError(null);
    setCarta((prev) => {
      const base = prev.trim();
      const combinado = base ? `${base} ${texto}` : texto;
      return combinado.slice(0, MAX_CARACTERES);
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!nombre.trim() || !ciudad.trim() || !carta.trim()) {
      setError("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, ciudad, carta }),
      });

      const data = await res.json();

      if (!res.ok || typeof data.respuesta !== "string") {
        setError(data.error || "Ocurrió un error al enviar tu carta.");
        return;
      }

      const postalRecibida: CartaGuardada = data.carta
        ? { ...data.carta, respuesta: data.respuesta }
        : {
          id: crypto.randomUUID(),
          nombre: nombre.trim(),
          ciudad: ciudad.trim(),
          carta: carta.trim(),
          respuesta: data.respuesta,
          fecha: new Date().toISOString(),
        };

      setPostalActual(postalRecibida);
      setCartasRecientes((prev) => [
        {
          id: postalRecibida.id,
          nombre: postalRecibida.nombre,
          ciudad: postalRecibida.ciudad,
          respuesta: postalRecibida.respuesta,
          createdAt: postalRecibida.fecha,
        },
        ...prev,
      ]);
      setCarta("");
    } catch {
      setError("No pudimos conectar con el Polo Norte. Inténtalo de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf8f1] text-[#241b17]">
      {/* Cenefa festiva superior */}
      <div
        aria-hidden="true"
        className="h-2.5 w-full"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, #9e1b24 0px, #9e1b24 12px, #fcf8f1 12px, #fcf8f1 22px, #1d5c37 22px, #1d5c37 34px, #fcf8f1 34px, #fcf8f1 44px)",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Encabezado */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-8 border-b border-[#ebe2d5]">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#ebf0e8] text-[#2e5238] text-[11px] font-bold tracking-wider uppercase mb-3">
              Correo oficial del Polo Norte
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold tracking-tight text-[#9e1427]">
              La Correspondencia de Santa
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#5e5049] max-w-xl">
              Escribe tu carta navideña, envíala directo al taller y recibe una postal personalizada desde el Polo Norte.
            </p>
          </div>

          <div className="self-start sm:self-center rounded-xl border border-[#e6ddd0] bg-white px-4 py-2.5 shadow-xs">
            <p className="text-xs font-semibold text-[#241b17]">
              Taller en operación
            </p>
            <p className="text-xs text-[#6e5f57]">
              Rodolfo y los elfos en línea
            </p>
          </div>
        </header>

        {/* Diseño en dos paneles */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Panel Izquierdo: Formulario */}
          <section
            aria-label="Formulario para enviar carta a Santa"
            className="lg:col-span-5 bg-white rounded-2xl border border-[#ebe2d5] shadow-sm p-5 sm:p-7"
          >
            <div className="mb-5">
              <h2 className="text-xl font-serif font-bold text-[#241b17]">
                Escribe tu carta
              </h2>
              <p className="text-sm text-[#6e5f57] mt-0.5">
                Completa tus datos para que Santa sepa a dónde enviar su postal.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-sm font-semibold text-[#2e231e] mb-1.5"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía"
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#e2d9cb] bg-[#fdfcfa] px-3.5 py-2.5 text-sm text-[#241b17] placeholder-[#a6988e] focus:border-[#9e1427] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9e1427]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="block text-sm font-semibold text-[#2e231e] mb-1.5"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Santiago, Madrid, Bogotá..."
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#e2d9cb] bg-[#fdfcfa] px-3.5 py-2.5 text-sm text-[#241b17] placeholder-[#a6988e] focus:border-[#9e1427] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9e1427]/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#2e231e]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-medium ${carta.length >= MAX_CARACTERES
                      ? "text-[#9e1427]"
                      : "text-[#7d6e66]"
                      }`}
                  >
                    {carta.length}/{MAX_CARACTERES}
                  </span>
                </div>
                <textarea
                  id="carta"
                  rows={5}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value.slice(0, MAX_CARACTERES))}
                  placeholder="Querido Santa, este año quiero contarte..."
                  maxLength={MAX_CARACTERES}
                  required
                  className="w-full rounded-xl border border-[#e2d9cb] bg-[#fdfcfa] px-3.5 py-2.5 text-sm text-[#241b17] placeholder-[#a6988e] focus:border-[#9e1427] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9e1427]/15 resize-y"
                />
              </div>

              <div className="pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#6e5f57] mb-2">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
                    <button
                      key={sugerencia}
                      type="button"
                      onClick={() => agregarSugerencia(sugerencia)}
                      className="text-left text-xs px-3 py-1.5 rounded-full bg-[#f7f2e8] hover:bg-[#efe5d3] text-[#4a3c35] border border-[#e6dccb] transition-colors cursor-pointer"
                    >
                      + {sugerencia}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#fdecee] border border-[#f5c2c7] px-4 py-3 text-sm text-[#9e1427] font-medium"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl bg-[#a61128] hover:bg-[#8a0d20] disabled:bg-[#cc7a86] text-white font-semibold py-3 px-5 text-sm sm:text-base shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {enviando ? "Enviando..." : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>

          {/* Panel Derecho: Buzón Postal Navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="lg:col-span-7 bg-white rounded-2xl border border-[#ebe2d5] shadow-sm p-5 sm:p-7"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-serif font-bold text-[#241b17]">
                  Buzón Postal Navideño
                </h2>
                <p className="text-sm text-[#6e5f57] mt-0.5">
                  Revisa la respuesta de Santa o explora las cartas recientes.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="inline-flex self-start sm:self-auto rounded-xl bg-[#f5f0e6] p-1 border border-[#e8dfd1]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${tabActiva === "postal"
                    ? "bg-[#a61128] text-white shadow-xs"
                    : "text-[#4a3c35] hover:text-[#241b17]"
                    }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${tabActiva === "recientes"
                    ? "bg-[#a61128] text-white shadow-xs"
                    : "text-[#4a3c35] hover:text-[#241b17]"
                    }`}
                >
                  Cartas recientes ({cartasRecientes.length})
                </button>
              </div>
            </div>

            {tabActiva === "postal" ? (
              <div>
                {enviando ? (
                  <div className="rounded-xl border border-dashed border-[#dfd5c5] bg-[#fcfaf5] p-10 text-center space-y-3">
                    <div className="text-3xl animate-bounce" aria-hidden="true">
                      🛷
                    </div>
                    <p className="text-lg font-serif font-bold text-[#9e1427]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="text-sm text-[#6e5f57]">
                      Pronto recibirás la respuesta oficial desde el taller del Polo Norte.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="bg-[#fcfaf5] rounded-xl p-6 sm:p-7 border-2 border-[#e5d9c6] shadow-inner relative">
                    <div className="flex items-start justify-between gap-4 border-b border-[#e8dfd1] pb-4 mb-4">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ebf0e8] text-[#2e5238] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                          Correo Aéreo · Polo Norte
                        </span>
                        <h3 className="text-lg sm:text-xl font-serif font-bold text-[#241b17]">
                          Para: {postalActual.nombre} ({postalActual.ciudad})
                        </h3>
                      </div>
                      <div
                        className="shrink-0 w-14 h-16 rounded-md border-2 border-dashed border-[#a61128] bg-[#fdecee] flex flex-col items-center justify-center text-center p-1"
                        aria-hidden="true"
                      >
                        <span className="text-xl leading-none">🎅</span>
                        <span className="text-[9px] font-bold uppercase text-[#9e1427] mt-1">
                          Polo Norte
                        </span>
                      </div>
                    </div>

                    <p className="text-base leading-relaxed font-serif text-[#2b211c] whitespace-pre-line">
                      {postalActual.respuesta}
                    </p>

                    <div className="mt-6 pt-4 border-t border-[#e8dfd1] flex items-center justify-between text-xs text-[#6e5f57]">
                      <span className="font-semibold text-[#9e1427]">
                        Con cariño, Santa Claus
                      </span>
                      <span>
                        {new Date(postalActual.fecha).toLocaleDateString("es-ES", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </article>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#dfd5c5] bg-[#fcfaf5] px-6 py-12 sm:py-14 text-center">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-[#fbe9ec] text-[#9e1427] text-[11px] font-bold tracking-wider uppercase mb-3">
                      Buzón esperando correspondencia
                    </span>
                    <h3 className="text-lg sm:text-xl font-serif font-bold text-[#241b17]">
                      Tu postal de Santa aparecerá aquí
                    </h3>
                    <p className="mt-2 text-sm text-[#6e5f57] max-w-md mx-auto">
                      Escribe tu nombre, tu ciudad y tu mensaje en el formulario de la izquierda. Cuando lo envíes, recibirás una postal personalizada desde el taller.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
                {cargandoRecientes ? (
                  <p className="text-sm text-[#6e5f57] text-center py-8">
                    Cargando cartas recientes...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#dfd5c5] bg-[#fcfaf5] p-10 text-center">
                    <p className="text-sm text-[#6e5f57]">
                      Aún no han llegado cartas al buzón. ¡Sé el primero en escribirle a Santa!
                    </p>
                  </div>
                ) : (
                  cartasRecientes.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl bg-[#fcfaf5] p-4 sm:p-5 border border-[#e8dfd1]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <h3 className="font-serif font-bold text-[#9e1427] text-base">
                          {item.nombre} ·{" "}
                          <span className="font-sans font-medium text-sm text-[#6e5f57]">
                            {item.ciudad}
                          </span>
                        </h3>
                        {item.createdAt && (
                          <span className="text-xs text-[#7d6e66]">
                            {new Date(item.createdAt).toLocaleTimeString("es-ES", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>
                      <div className="rounded-lg bg-white p-3 text-xs sm:text-sm text-[#241b17] border border-[#ebe2d5] border-l-4 border-l-[#1d5c37]">
                        <span className="font-semibold text-[#1d5c37]">
                          Respuesta de Santa:{" "}
                        </span>
                        {item.respuesta}
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}