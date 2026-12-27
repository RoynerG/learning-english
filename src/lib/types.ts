export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export type Skill = 'reading' | 'listening' | 'speaking' | 'writing' | 'grammar' | 'vocab'
export const SKILLS: Skill[] = ['reading', 'listening', 'speaking', 'writing', 'grammar', 'vocab']
export const SKILL_NAME: Record<Skill, string> = { reading: 'Leer', listening: 'Escuchar', speaking: 'Hablar', writing: 'Escribir', grammar: 'Gramática', vocab: 'Vocabulario' }

export interface Mcq { q: string; options: string[]; answer: string; why: string }
export interface Word { en: string; es: string; ex?: string; src: string }
export interface Sentence { en: string; es: string }
export interface Unit { id: string; level: Level; title: string; sub: string; notes: string[]; trap: string; words: Word[]; sentences: Sentence[]; quiz: Mcq[] }
export interface Reading { id: string; level: Level; cat: string; title: string; paras: string[]; words: Word[]; quiz: Mcq[] }
export interface Dialogue { id: string; level: Level; title: string; lines: { who: 'A' | 'B'; text: string }[]; quiz: Mcq[] }

export type ExKind = 'mcq' | 'build' | 'type' | 'dictation' | 'speak' | 'gap' | 'match'
export interface Exercise {
  kind: ExKind; skill: Skill; prompt: string; sub?: string; options?: string[]; answer: string; why?: string
  audio?: string; pairs?: [string, string][]; ref: string; passage?: string[]
}
