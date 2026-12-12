"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Field, Select } from "@/components/ui/field";
import { Bienvenida, type DatosBienvenida } from "./bienvenida";

const BASE: DatosBienvenida = {
  nombre: "Ana",
  tienda: "Panadería Luna",
  plan: "Tienda + Clientes",
  rediseno: false,
  publicada: false,
  mantenimiento: false,
  muestraPendientes: true,
  primerPendiente: { tipo: "formulario", titulo: "Completá tus datos" },
};

const VARIANTES: Record<string, { nombre: string; datos: DatosBienvenida }> = {
  nueva: { nombre: "Tienda nueva", datos: BASE },
  rediseno: { nombre: "Rediseño", datos: { ...BASE, rediseno: true } },
  publicada: {
    nombre: "Tienda ya publicada",
    datos: { ...BASE, publicada: true, muestraPendientes: false, primerPendiente: null },
  },
  "sin-pendientes": {
    nombre: "Sin pendientes",
    datos: { ...BASE, primerPendiente: null, nosToca: "Estamos diseñando tu tienda." },
  },
  mantenimiento: { nombre: "Plan con mantenimiento", datos: { ...BASE, mantenimiento: true } },
};

/** Selector de variantes para probar la bienvenida en /muestrario/bienvenida. */
export function DemoBienvenida() {
  const [variante, setVariante] = useState("nueva");
  const [abierta, setAbierta] = useState(false);
  const [paso, setPaso] = useState(0);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = q.get("variante");
    if (!v || !VARIANTES[v]) return;
    const r = requestAnimationFrame(() => {
      setVariante(v);
      setPaso(Number(q.get("pantalla") ?? 0));
      setAbierta(true);
    });
    return () => cancelAnimationFrame(r);
  }, []);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Eyebrow>Muestrario</Eyebrow>
        <h1 className="text-[clamp(1.8rem,3vw,2.4rem)] font-bold tracking-title">Bienvenida</h1>
        <p className="text-muted">Datos de ejemplo: Ana, Panadería Luna. Elegí una variante y abrila.</p>
      </header>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Variante" required>
          {(control) => (
            <Select {...control} value={variante} onChange={(e) => setVariante(e.target.value)}>
              {Object.entries(VARIANTES).map(([id, v]) => (
                <option key={id} value={id}>
                  {v.nombre}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Button onClick={() => setAbierta(true)}>Ver la bienvenida</Button>
      </div>
      <Bienvenida datos={VARIANTES[variante].datos} abierta={abierta}
        pasoInicial={paso}
        onCerrar={() => {
          setAbierta(false);
          setPaso(0);
        }}
      />
    </div>
  );
}
