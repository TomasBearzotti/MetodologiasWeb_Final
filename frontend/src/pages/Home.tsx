// Vista publica inicial (Inicio / Cartelera).
export const Home = () => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-bold text-slate-900">EventPass — Cartelera de Eventos</h2>
      <p className="mt-2 text-slate-600">
        Bienvenida/o a la vista pública principal. Acá se mostrará la cartelera de próximos eventos,
        artistas y recintos.
      </p>
    </section>
  );
};
