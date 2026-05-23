import { BadgeCheck, Bolt, Hammer, ShieldCheck, ShowerHead, Wrench } from 'lucide-react';

export const heroSlides = [
  {
    title: 'Técnicos certificados para resolver problemas del hogar',
    text: 'Encuentra especialistas por servicio, comuna, rating y disponibilidad desde una plataforma segura.',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1600&q=85',
  },
  {
    title: 'Electricidad, gasfitería y reparaciones con respaldo',
    text: 'Publica tu solicitud, recibe atención profesional y sigue el avance desde tu panel.',
    image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=1600&q=85',
  },
  {
    title: 'Un marketplace confiable para servicios del hogar',
    text: 'Perfiles verificados, calificaciones reales y notificaciones para cada etapa del servicio.',
    image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1600&q=85',
  },
];

export const serviceCards = [
  { title: 'Electricidad', icon: Bolt, text: 'Instalaciones, fallas, tableros y mantenciones.' },
  { title: 'Gasfitería', icon: ShowerHead, text: 'Filtraciones, artefactos, grifería y emergencias.' },
  { title: 'Reparaciones', icon: Hammer, text: 'Arreglos menores, muebles, puertas y terminaciones.' },
  { title: 'Mantención', icon: Wrench, text: 'Servicios preventivos y soporte programado.' },
];

export const featuredTechnicians = [
  { rut: '11111111-1', name: 'Carlos Mendoza', service: 'Electricista certificado', commune: 'Santiago', rating: 4.9, jobs: 138 },
  { rut: '22222222-2', name: 'Paula Rivas', service: 'Gasfíter experta', commune: 'Providencia', rating: 4.8, jobs: 121 },
  { rut: '33333333-3', name: 'Jorge Silva', service: 'Maestro reparador', commune: 'La Florida', rating: 4.7, jobs: 96 },
];

export const trustItems = [
  { title: 'Técnicos verificados', icon: BadgeCheck },
  { title: 'Gestión segura', icon: ShieldCheck },
  { title: 'Respuesta rápida', icon: Bolt },
];