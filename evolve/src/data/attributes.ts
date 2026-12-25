import type { AttributeDef } from '../types'

export const attributes: AttributeDef[] = [
  {
    id: 'strength',
    name: 'Strength',
    description: 'Physical power, resilience and the discipline of the body.',
    icon: 'dumbbell',
  },
  {
    id: 'intelligence',
    name: 'Intelligence',
    description: 'Learning, reasoning and the hunger for understanding.',
    icon: 'lightbulb',
  },
  {
    id: 'focus',
    name: 'Focus',
    description: 'Concentration, presence and sustained attention.',
    icon: 'target',
  },
  {
    id: 'discipline',
    name: 'Discipline',
    description: 'Consistency, structure and doing what you said you would.',
    icon: 'shield',
  },
  {
    id: 'vitality',
    name: 'Vitality',
    description: 'Energy, recovery and the will to keep going.',
    icon: 'heart',
  },
]

export const attributeById = (id: string) =>
  attributes.find((a) => a.id === id)
