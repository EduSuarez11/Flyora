import { IFieldDashboard } from "./IFieldDashboard";

export const fieldsOfDashboard: IFieldDashboard[] =  [
    { label: 'Inicio', href: '#', active: true, icon: { elements: [{ type: 'path', d: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10z' }] } },
    { label: 'Vuelos', href: '#', active: false, icon: { elements: [{ type: 'path', d: 'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5L21 16z' }] } },
    { label: 'Hoteles', href: '#', active: false, icon: { elements: [{ type: 'path', d: 'M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18v2M21 18v2M3 14h18M7 10V6a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v4' }] } },
    { label: 'Paquetes', href: '#', active: false, icon: { elements: [{ type: 'path', d: 'M12 3 3 7v10l9 4 9-4V7l-9-4zM3 7l9 4 9-4M12 11v10' }] } },
    { label: 'Mis viajes', href: '#', active: false, icon: { elements: [{ type: 'rect', x: 4, y: 7, width: 16, height: 14, rx: 2 }, { type: 'path', d: 'M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 13h16' }] } },
    { label: 'Guardados', href: '#', active: false, icon: { elements: [{ type: 'path', d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8z' }] } },
    { label: 'Ofertas', href: '#', active: false, icon: { elements: [{ type: 'path', d: 'M20.6 13.6 13.4 20.8a2 2 0 0 1-2.8 0l-7.4-7.4a2 2 0 0 1-.6-1.4V4a1 1 0 0 1 1-1h8a2 2 0 0 1 1.4.6l7.6 7.6a2 2 0 0 1 0 2.8z' }, { type: 'circle', cx: 7.5, cy: 7.5, r: 1.5 }] } },
    { label: 'Cuenta', href: '#', active: false, icon: { elements: [{ type: 'circle', cx: 12, cy: 8, r: 4 }, { type: 'path', d: 'M4 21a8 8 0 0 1 16 0' }] } }
  ]