export interface ZakatInput {
  currency: 'CHF';
  cashMinorUnits: number;
  eligibleAssetsMinorUnits: number;
  deductibleLiabilitiesMinorUnits: number;
  nisabMinorUnits: number;
  nisabSource: string;
  nisabCheckedAt: string;
  holdingPeriodSatisfied: boolean;
  calculationPolicyId: string;
}

// Geldbetraege als ganze Rappen. Regeln und Nisab-Quelle vor Engine-Implementierung definieren.
export interface FinanceEntry {
  id: string;
  amountMinorUnits: number;
  currency: 'CHF';
  recordedAt: number;
  category: string;
}
