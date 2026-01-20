
import React from 'react';
import { Category, Priority, OccurrenceStatus } from './types';

export const CATEGORIES: Category[] = [
  { id: 'buraco', name: 'Buraco na Via', icon: '🕳️', slaHours: 48 },
  { id: 'iluminacao', name: 'Iluminação Pública', icon: '💡', slaHours: 24 },
  { id: 'lixo', name: 'Lixo/Entulho', icon: '🗑️', slaHours: 12 },
  { id: 'poda', name: 'Poda de Árvore', icon: '🌳', slaHours: 72 },
  { id: 'esgoto', name: 'Esgoto/Drenagem', icon: '💧', slaHours: 24 },
  { id: 'outros', name: 'Outros', icon: '❓', slaHours: 48 },
];

export const STATUS_LABELS: Record<OccurrenceStatus, { label: string; color: string }> = {
  [OccurrenceStatus.OPEN]: { label: 'Aberto', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  [OccurrenceStatus.IN_PROGRESS]: { label: 'Em Atendimento', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  [OccurrenceStatus.RESOLVED]: { label: 'Resolvido', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  [OccurrenceStatus.CANCELLED]: { label: 'Cancelado', color: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export const PRIORITY_LABELS: Record<Priority, { label: string; color: string }> = {
  [Priority.LOW]: { label: 'Baixa', color: 'text-blue-500' },
  [Priority.MEDIUM]: { label: 'Média', color: 'text-green-500' },
  [Priority.HIGH]: { label: 'Alta', color: 'text-orange-500' },
  [Priority.CRITICAL]: { label: 'Crítica', color: 'text-red-500 font-bold' },
};
