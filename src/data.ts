import { VocabItem } from './types';
export type { VocabItem };
import { N1_PART1 } from './data/n1_part1';
import { N1_PART2 } from './data/n1_part2';
import { N1_PART3 } from './data/n1_part3';
import { N1_PART4 } from './data/n1_part4';
import { N1_PART5 } from './data/n1_part5';
import { N1_PART6 } from './data/n1_part6';
import { N3_PART1 } from './data/n3_part1';
import { N3_PART2 } from './data/n3_part2';
import { N3_PART3 } from './data/n3_part3';
import { N4_PART1 } from './data/n4_part1';
import { N5_PART1 } from './data/n5_part1';
import { N2_PART1 } from './data/n2_part1';
import { N2_PART2 } from './data/n2_part2';

// N1-N5 Data placeholders (to be filled later)
export const N1_DATA: VocabItem[] = [
  ...N1_PART1,
  ...N1_PART2,
  ...N1_PART3,
  ...N1_PART4,
  ...N1_PART5,
  ...N1_PART6,
];
export const N2_DATA: VocabItem[] = [...N2_PART1, ...N2_PART2];
export const N3_DATA: VocabItem[] = [...N3_PART1, ...N3_PART2, ...N3_PART3];
export const N4_DATA: VocabItem[] = [...N4_PART1];
export const N5_DATA: VocabItem[] = [...N5_PART1];

export const ALL_DATA: VocabItem[] = [
  ...N1_DATA,
  ...N2_DATA,
  ...N3_DATA,
  ...N4_DATA,
  ...N5_DATA,
];
