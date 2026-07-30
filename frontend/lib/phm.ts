/**
 * Domain vocabulary for the PHMAP-2023 spacecraft propulsion challenge.
 *
 * The backend returns each of the five task heads as a bare integer. Decoding
 * those into labels lives here rather than inside a component, so the results
 * panel and the analytics page always describe a class the same way.
 */

export interface PredictionResult {
  case_number: number | null
  task1_normal_abnormal: number
  task2_abnormality_type: number
  task3_bubble_location: number
  task4_failed_solenoid: number
  task5_opening_ratio: number
  confidence?: number
}

/** How alarming a prediction is - drives colour, never text alone. */
export type Severity = 'nominal' | 'caution' | 'critical'

export const BUBBLE_LOCATIONS = [
  'None',
  'BP1',
  'BP2',
  'BP3',
  'BP4',
  'BP5',
  'BP6',
  'BP7',
  'BV1',
] as const

export const ABNORMALITY_TYPES: Record<number, string> = {
  0: 'None',
  2: 'Bubble contamination',
  3: 'Solenoid valve fault',
}

export function isAbnormal(p: PredictionResult): boolean {
  return p.task1_normal_abnormal !== 0
}

export function severityOf(p: PredictionResult): Severity {
  if (!isAbnormal(p)) return 'nominal'
  // Bubble contamination degrades performance; a stuck solenoid is a hard fault.
  return p.task2_abnormality_type === 2 ? 'caution' : 'critical'
}

export function abnormalityLabel(p: PredictionResult): string {
  return ABNORMALITY_TYPES[p.task2_abnormality_type] ?? `Unknown (${p.task2_abnormality_type})`
}

export function bubbleLocationLabel(p: PredictionResult): string {
  return BUBBLE_LOCATIONS[p.task3_bubble_location] ?? `Unknown (${p.task3_bubble_location})`
}

export function solenoidLabel(p: PredictionResult): string {
  return p.task4_failed_solenoid === 0 ? 'None' : `SV${p.task4_failed_solenoid}`
}

/** The five challenge tasks, in order, as label/value pairs for display. */
export function taskBreakdown(p: PredictionResult): { task: string; name: string; value: string }[] {
  return [
    { task: 'Task 1', name: 'Normal / abnormal', value: isAbnormal(p) ? 'Abnormal' : 'Normal' },
    { task: 'Task 2', name: 'Abnormality type', value: abnormalityLabel(p) },
    { task: 'Task 3', name: 'Bubble location', value: bubbleLocationLabel(p) },
    { task: 'Task 4', name: 'Failed solenoid', value: solenoidLabel(p) },
    { task: 'Task 5', name: 'Opening ratio', value: `${p.task5_opening_ratio.toFixed(1)}%` },
  ]
}

export const SEVERITY_STYLES: Record<Severity, { label: string; chip: string; dot: string }> = {
  nominal: {
    label: 'Nominal',
    chip: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    dot: 'bg-emerald-400',
  },
  caution: {
    label: 'Caution',
    chip: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    dot: 'bg-amber-400',
  },
  critical: {
    label: 'Critical',
    chip: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    dot: 'bg-rose-400',
  },
}
