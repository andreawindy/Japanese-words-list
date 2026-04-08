export interface VocabItem {
  id: string;
  expression: string;
  reading: string;
  meaning: string;
  level: 'N1' | 'N2' | 'N3' | 'N4' | 'N5';
}
