import { notFound } from "next/navigation";

// Rutas desconocidas dentro de un idioma: usan el 404 localizado.
export default function CatchAll() {
  notFound();
}
