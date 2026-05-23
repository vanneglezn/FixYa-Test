import { ArrowRight, CheckCircle2, ClipboardCheck, Search, ShieldCheck, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { SectionHeader } from '../../components/common/SectionHeader';
import { TechnicianCard } from '../../components/common/TechnicianCard';
import { featuredTechnicians, heroSlides, serviceCards, trustItems } from '../../data/mockData';

const howItWorks = [
  {
    icon: Search,
    title: 'Busca especialistas',
    text: 'Explora todos los Fixers disponibles y filtra por servicio, comuna, nombre, especialidad y reputación.',
    chips: ['Todos los técnicos', 'Servicio', 'Comuna', 'Rating'],
    action: 'Ver Fixers',
    to: '/marketplace',
  },
  {
    icon: ClipboardCheck,
    title: 'Crea una solicitud',
    text: 'Completa servicio, comuna, urgencia, dirección, tipo de problema, referencia y descripción para recibir cotizaciones.',
    chips: ['Urgencia', 'Dirección', 'Problema', 'Cotizaciones'],
    action: 'Crear solicitud',
    to: '/cliente/crear-solicitud',
  },
  {
    icon: Star,
    title: 'Evalúa el servicio',
    text: 'Comienza o resuelve tu trabajo con alguno de nuestros Fixers y deja tu recomendación para otros clientes.',
    chips: ['Reseñas', 'Calificación', 'Confianza', 'Historial'],
    action: 'Ver reseñas',
    to: '/ratings',
  },
];

export function Home() {
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setSlide((value) => (value + 1) % heroSlides.length), 5200);
    return () => window.clearInterval(id);
  }, []);

  const current = heroSlides[slide];

  return (
    <main>
      <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-slate-950 text-white">
        <img src={current.image} alt="Técnicos FixYa trabajando" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-700" />
        <div className="absolute inset-0 bg-slate-950/50" />
        <div className="container-page relative grid min-h-[calc(100vh-4rem)] items-center pb-14 pt-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-bold ring-1 ring-white/20"><ShieldCheck className="h-4 w-4 text-accent-400" />Marketplace profesional de servicios del hogar</div>
            <h1 className="text-4xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">{current.title}</h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-100">{current.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link to="/marketplace"><Button icon={Search} variant="accent" className="w-full sm:w-auto">Buscar técnico</Button></Link><Link to="/registro"><Button icon={ArrowRight} variant="secondary" className="w-full sm:w-auto">Registrarme</Button></Link></div>
            <div className="mt-10 grid gap-3 sm:grid-cols-3">{trustItems.map(({ title, icon: Icon }) => <div key={title} className="flex items-center gap-2 rounded-lg bg-white/10 p-3 text-sm font-bold ring-1 ring-white/15"><Icon className="h-4 w-4 text-accent-400" />{title}</div>)}</div>
          </div>
          <div className="mt-10 rounded-lg bg-white p-5 text-slate-900 shadow-soft lg:ml-auto lg:mt-0 lg:max-w-md">
            <p className="text-sm font-black uppercase text-brand-600">Solicitud rápida</p>
            <h2 className="mt-2 text-2xl font-black">Describe tu problema y encuentra ayuda hoy</h2>
            <div className="mt-5 space-y-3 text-sm text-slate-600"><p className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-500" />Busca por servicio y comuna.</p><p className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-500" />Revisa calificaciones antes de solicitar.</p><p className="flex gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-500" />Gestiona solicitudes desde tu panel.</p></div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16" id="como-funciona"><div className="container-page"><SectionHeader eyebrow="Cómo funciona" title="Tres pasos para solucionar problemas del hogar" description="FixYa ordena la búsqueda, cotización y seguimiento de servicios para que clientes y técnicos trabajen con claridad." />
        <div className="grid gap-5 md:grid-cols-3">{howItWorks.map(({ icon: Icon, title, text, chips, action, to }) => <Card key={title} className="flex h-full flex-col p-6"><Icon className="h-9 w-9 text-brand-600" /><h3 className="mt-4 text-xl font-black">{title}</h3><p className="mt-2 text-slate-600">{text}</p><div className="mt-5 flex flex-wrap gap-2">{chips.map((chip) => <span key={chip} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-black text-brand-700">{chip}</span>)}</div><div className="mt-6"><Link to={to}><Button variant="secondary" className="w-full">{action}</Button></Link></div></Card>)}</div></div></section>

      <section className="py-16"><div className="container-page"><SectionHeader eyebrow="Profesionales destacados" title="Técnicos con alta calificación" description="Una muestra de perfiles para iniciar rápido. Al conectar tu backend se mostrarán los técnicos reales." action={<Link to="/marketplace"><Button variant="secondary">Ver marketplace</Button></Link>} />
        <div className="grid gap-5 md:grid-cols-3">{featuredTechnicians.map((technician) => <TechnicianCard key={technician.rut} technician={technician} />)}</div></div></section>

      <section className="bg-white py-16"><div className="container-page"><SectionHeader eyebrow="Servicios disponibles" title="Cobertura para las necesidades más comunes del hogar" />
        <div className="grid gap-5 md:grid-cols-4">{serviceCards.map(({ title, text, icon: Icon }) => <Card key={title} className="p-6"><span className="grid h-11 w-11 place-items-center rounded-lg bg-accent-400/25 text-yellow-800"><Icon className="h-6 w-6" /></span><h3 className="mt-4 font-black">{title}</h3><p className="mt-2 text-sm text-slate-600">{text}</p></Card>)}</div></div></section>
    </main>
  );
}