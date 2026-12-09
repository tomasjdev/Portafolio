import type { UiKey } from '../data/ui';
import type { Categoria } from './projects';
import type { Proyecto } from './schemas';

/** ui key for each project category (filter buttons and card meta). */
export const categoryKey: Record<Categoria, UiKey> = {
  practica: 'catPractica',
  universidad: 'catUniversidad',
  pedido: 'catPedido',
  bot: 'catBot',
  juego: 'catJuego',
  automatizacion: 'catAutomatizacion',
};

/** ui key for each project status. */
export const statusKey: Record<Proyecto['estado'], UiKey> = {
  'en-uso': 'statusInUse',
  completo: 'statusComplete',
  'en-desarrollo': 'statusInDevelopment',
  pausado: 'statusPaused',
};
