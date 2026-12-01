"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Trophy, 
  Calendar as CalendarIcon, 
  MapPin, 
  Navigation, 
  Clock, 
  Share2, 
  Filter, 
  CheckCircle2, 
  ChevronRight, 
  Camera, 
  Sparkles, 
  Dumbbell,
  Phone
} from "lucide-react";
import { Match } from "@/types";
import { Store } from "@/lib/store";
import { generateMatchAnnouncementWhatsApp } from "@/lib/whatsapp";

function formatMatchDate(dateStr: string): string {
  if (!dateStr) return "Fecha por definir";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const day = parseInt(parts[2], 10);
  const monthNames = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
  ];
  const monthIdx = parseInt(parts[1], 10) - 1;
  return `${day} de ${monthNames[monthIdx] || parts[1]}, ${parts[0]}`;
}

export default function CalendarioPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [categories, setCategories] = useState<string[]>(["Todas"]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [mData, cData] = await Promise.all([
        Store.getMatches(),
        Store.getCategories(),
      ]);
      setMatches(mData);
      setCategories(["Todas", ...cData]);
      setLoading(false);
    }
    fetchData();
  }, []);

  const isMatchFinished = (m: Match) => {
    if (m.status === "finished") return true;
    if (!m.matchDate) return false;
    const today = new Date().toISOString().split("T")[0];
    return m.matchDate < today;
  };

  const upcomingMatches = matches.filter((m) => !isMatchFinished(m));
  const finishedMatches = matches.filter((m) => isMatchFinished(m));

  const filteredMatches = matches.filter((m) => {
    const matchCat = selectedCategory === "Todas" || m.category === selectedCategory;
    const finished = isMatchFinished(m);
    const matchStat =
      selectedStatus === "all" ||
      (selectedStatus === "upcoming" && !finished) ||
      (selectedStatus === "finished" && finished);
    return matchCat && matchStat;
  });

  const handleShareWhatsApp = (match: Match) => {
    const text = generateMatchAnnouncementWhatsApp(
      match.opponent,
      match.category,
      match.matchDate,
      match.matchTime,
      match.location,
      match.locationUrl
    );
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-golden-500/15 border border-golden-500/40 text-golden-400 text-xs font-black uppercase tracking-wider">
          <CalendarIcon className="w-4 h-4" />
          <span>Temporada Oficial Guanacaste 2026</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
          Horarios & <span className="text-transparent bg-clip-text bg-gradient-to-r from-golden-300 via-golden-400 to-amber-500">Entrenamientos Oficiales</span>
        </h1>
        <p className="text-sm sm:text-base text-gray-300 max-w-2xl mx-auto">
          Programación semanal de entrenamientos, clínicas de tecnificación y agenda deportiva de <strong>Golden Sport Academy Santa Cruz</strong>.
        </p>
      </div>

      {/* SECCIÓN PRINCIPAL: HORARIO OFICIAL DE ENTRENAMIENTOS SEMANALES */}
      <div className="rounded-3xl bg-gradient-to-r from-dark-900 via-dark-800 to-dark-900 border-2 border-golden-500/50 p-6 sm:p-10 shadow-2xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-gray-800">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-golden-500/20 text-golden-400 text-xs font-black uppercase border border-golden-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sede Central Santa Bárbara</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
              Cronograma Semanal de Clases & Entrenamientos
            </h2>
            <p className="text-xs sm:text-sm text-gray-300">
              Dirigido por la entrenadora <strong>Lenny Monge</strong> • Certificación FECOBA
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://wa.me/50662806989?text=Hola%20Coach%20Lenny%20Monge,%20deseo%20consultar%20sobre%20los%20horarios%20de%20entrenamiento"
              target="_blank"
              rel="noreferrer"
              className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase flex items-center gap-2 shadow-lg transition-transform hover:scale-105"
            >
              <span>Consultar Inscripción</span>
              <ChevronRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Las 3 Sesiones Oficiales (Solo Días y Horas) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Martes */}
          <div className="p-6 rounded-3xl bg-dark-950 border-2 border-golden-500/40 hover:border-golden-400 transition-all space-y-4 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-golden-500/20 text-golden-300 border border-golden-500/40">
                  Tarde / Noche
                </span>
                <div className="w-9 h-9 rounded-xl bg-golden-500/20 text-golden-400 flex items-center justify-center border border-golden-500/30">
                  <CalendarIcon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">Martes</h3>
                <div className="flex items-center gap-2 text-golden-400 font-extrabold text-lg pt-2">
                  <Clock className="w-5 h-5 text-golden-400 shrink-0" />
                  <span>6:00 PM - 7:30 PM</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5 text-gray-300 font-medium">
                <MapPin className="w-4 h-4 text-golden-500 shrink-0" />
                <span>Santa Bárbara</span>
              </span>
              <span className="text-emerald-400 font-bold text-[11px] uppercase flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Activo</span>
              </span>
            </div>
          </div>

          {/* Jueves */}
          <div className="p-6 rounded-3xl bg-dark-950 border-2 border-golden-500/40 hover:border-golden-400 transition-all space-y-4 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Tarde / Noche
                </span>
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                  <CalendarIcon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">Jueves</h3>
                <div className="flex items-center gap-2 text-golden-400 font-extrabold text-lg pt-2">
                  <Clock className="w-5 h-5 text-golden-400 shrink-0" />
                  <span>6:00 PM - 7:30 PM</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5 text-gray-300 font-medium">
                <MapPin className="w-4 h-4 text-golden-500 shrink-0" />
                <span>Santa Bárbara</span>
              </span>
              <span className="text-emerald-400 font-bold text-[11px] uppercase flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Activo</span>
              </span>
            </div>
          </div>

          {/* Sábados */}
          <div className="p-6 rounded-3xl bg-dark-950 border-2 border-golden-500/40 hover:border-golden-400 transition-all space-y-4 shadow-xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Mañana
                </span>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                  <CalendarIcon className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">Sábados</h3>
                <div className="flex items-center gap-2 text-golden-400 font-extrabold text-lg pt-2">
                  <Clock className="w-5 h-5 text-golden-400 shrink-0" />
                  <span>8:00 AM - 9:30 AM</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800/80 flex items-center justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1.5 text-gray-300 font-medium">
                <MapPin className="w-4 h-4 text-golden-500 shrink-0" />
                <span>Santa Bárbara</span>
              </span>
              <span className="text-emerald-400 font-bold text-[11px] uppercase flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Activo</span>
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 sm:p-6 rounded-2xl bg-dark-900 border border-gray-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedStatus("all")}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedStatus === "all"
                  ? "bg-golden-500 text-dark-950 shadow-md font-black"
                  : "bg-dark-800 text-gray-400 hover:text-white border border-gray-700"
              }`}
            >
              Todos los Encuentros ({matches.length})
            </button>
            <button
              onClick={() => setSelectedStatus("upcoming")}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedStatus === "upcoming"
                  ? "bg-golden-500 text-dark-950 shadow-md font-black"
                  : "bg-dark-800 text-gray-400 hover:text-white border border-gray-700"
              }`}
            >
              Próximos ({upcomingMatches.length})
            </button>
            <button
              onClick={() => setSelectedStatus("finished")}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedStatus === "finished"
                  ? "bg-golden-500 text-dark-950 shadow-md font-black"
                  : "bg-dark-800 text-gray-400 hover:text-white border border-gray-700"
              }`}
            >
              Jugados ({finishedMatches.length})
            </button>
          </div>

          {/* Category Selector */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-golden-400 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full md:w-auto px-3.5 py-2 rounded-xl bg-dark-800 border border-gray-700 text-white text-xs font-semibold focus:outline-none focus:border-golden-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  Categoría: {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Match Cards List */}
      {loading ? (
        <div className="py-20 text-center text-gray-400">
          <div className="w-10 h-10 border-2 border-golden-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm">Cargando cartelera oficial...</p>
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="py-16 px-4 text-center bg-dark-900 rounded-3xl border border-gray-800 space-y-3">
          <CalendarIcon className="w-12 h-12 text-golden-400/70 mx-auto" />
          <h3 className="text-lg font-bold text-white">
            {selectedStatus === "upcoming"
              ? "Próximos partidos por confirmar"
              : "No hay partidos para este filtro"}
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            {selectedStatus === "upcoming"
              ? "Los próximos encuentros oficiales se agregarán posteriormente en cuanto se definan las fechas y sedes."
              : "Intente seleccionando otra categoría o estado."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map((match) => {
            const isSantaCruzMatch = 
              match.summary?.includes("Santa Cruz") || 
              match.opponent?.includes("Santa Cruz") ||
              match.id === "mtc-tempisque-cbcb-2026-11-28" ||
              match.id === "mtc-lapaz-2026-11-07" ||
              match.id === "mtc-lib-1" ||
              match.id === "mtc-lib-5" ||
              match.id === "mtc-lib-6" ||
              match.id === "mtc-lib-7";
            const finished = isMatchFinished(match);
            const isLegacyLibMatch = [
              "mtc-lib-1",
              "mtc-lib-2",
              "mtc-lib-3",
              "mtc-lib-4",
              "mtc-lib-5",
              "mtc-lib-6",
              "mtc-lib-7",
            ].includes(match.id);

            return (
              <div
                key={match.id}
                className={`rounded-3xl p-6 transition-all space-y-4 flex flex-col justify-between shadow-xl ${
                  isSantaCruzMatch
                    ? "bg-dark-900 border-2 border-golden-500/60 hover:border-golden-400"
                    : "bg-dark-900/90 border border-gray-800 hover:border-golden-500/40"
                }`}
              >
                {/* Header card info */}
                <div className="flex items-center justify-between gap-2 border-b border-gray-800 pb-3">
                  <span className="text-xs font-black px-2.5 py-1 rounded-lg bg-golden-500/20 text-golden-400 border border-golden-500/30">
                    {match.category}
                  </span>

                  <div className="flex items-center gap-2">
                    {finished ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>JUGADO</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                        <Clock className="w-3.5 h-3.5" />
                        {match.matchTime}
                      </span>
                    )}
                  </div>
                </div>

                {/* Match Title / VS con Nombre Completo: Golden Sport Academy Santa Cruz */}
                <div className="space-y-2 py-2">
                  <div className="text-xs text-golden-400 font-bold uppercase">
                    {formatMatchDate(match.matchDate)}
                  </div>
                  
                  <div className="text-base font-black text-white">
                    {!isLegacyLibMatch && (
                      <div className="space-y-1">
                        <div className="text-white text-lg">Golden Sport Academy Santa Cruz ⭐</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-golden-400">{match.opponent}</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-1" && (
                      <div className="space-y-1">
                        <div className="text-golden-400">Golden Sport Academy Liberia</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-white text-lg">Golden Sport Academy Santa Cruz ⭐</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-2" && (
                      <div className="space-y-1">
                        <div className="text-golden-400">Golden Sport Academy Liberia</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-white">Parajeles</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-3" && (
                      <div className="space-y-1">
                        <div className="text-golden-400">Golden Sport Academy Liberia</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-white">Parajeles (U12 Mixto)</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-4" && (
                      <div className="space-y-1">
                        <div className="text-golden-400">Golden Sport Academy Liberia</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-white">Parajeles (U14 Masc)</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-5" && (
                      <div className="space-y-1">
                        <div className="text-white text-lg">Golden Sport Academy Santa Cruz ⭐</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-golden-400">Parajeles (U12 Mixto)</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-6" && (
                      <div className="space-y-0.5">
                        <div className="text-golden-400">Golden Sport Academy Liberia</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-white text-base">Golden Sport Academy Santa Cruz (Fem) ⭐</div>
                      </div>
                    )}
                    {match.id === "mtc-lib-7" && (
                      <div className="space-y-0.5">
                        <div className="text-golden-400">Golden Sport Academy Liberia</div>
                        <div className="text-xs text-gray-400 font-bold">vs</div>
                        <div className="text-white text-base">Golden Sport Academy Santa Cruz (Mixto) ⭐</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Match Summary */}
                {match.summary && (
                  <p className="text-xs text-gray-300 bg-dark-950/70 p-3 rounded-xl border border-gray-800 leading-relaxed italic">
                    "{match.summary}"
                  </p>
                )}

                {/* Location & Buttons */}
                <div className="space-y-2 pt-2 border-t border-gray-800 text-xs text-gray-300">
                  <div className="flex items-center gap-1 text-gray-400">
                    <MapPin className="w-3.5 h-3.5 text-golden-400 shrink-0" />
                    <span className="truncate">{match.location}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      onClick={() => handleShareWhatsApp(match)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                      title="Compartir en WhatsApp"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    <Link
                      href="/galeria"
                      className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-dark-800 hover:bg-dark-700 text-golden-400 text-xs font-bold border border-golden-500/30 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Fotos</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
