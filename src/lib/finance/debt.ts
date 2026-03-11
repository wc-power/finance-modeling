import type { DebtScheduleRow, FinancingInputs } from "./types";

export function calculateDebt(
  financing: FinancingInputs,
  totalCapex: number,
  annualEBITDA: number[]
): {
  debtAmount: number;
  equityAmount: number;
  schedule: DebtScheduleRow[];
  annualInterest: number[];
  annualPrincipal: number[];
} {
  const rate = financing.interestRatePercent / 100;
  const tenor = financing.debtTenorYears;
  const maxLeverageDebt = totalCapex * financing.maxLeveragePercent / 100;
  const years = annualEBITDA.length;

  let debtAmount: number;
  const schedule: DebtScheduleRow[] = [];
  const annualInterest: number[] = [];
  const annualPrincipal: number[] = [];

  if (financing.amortizationType === "mortgage") {
    debtAmount = maxLeverageDebt;

    const payment =
      rate > 0
        ? debtAmount *
          (rate * Math.pow(1 + rate, tenor)) /
          (Math.pow(1 + rate, tenor) - 1)
        : debtAmount / tenor;

    let balance = debtAmount;

    for (let i = 0; i < years; i++) {
      if (balance <= 0 || i >= tenor) {
        schedule.push({
          year: i + 1,
          beginningBalance: 0,
          interest: 0,
          principal: 0,
          endingBalance: 0,
          dscr: annualEBITDA[i] > 0 ? Infinity : 0,
        });
        annualInterest.push(0);
        annualPrincipal.push(0);
        continue;
      }

      const interest = balance * rate;
      const principal = Math.min(payment - interest, balance);
      const endingBalance = balance - principal;
      const debtService = interest + principal;
      const dscr = debtService > 0 ? annualEBITDA[i] / debtService : Infinity;

      schedule.push({
        year: i + 1,
        beginningBalance: balance,
        interest,
        principal,
        endingBalance: Math.max(0, endingBalance),
        dscr,
      });

      annualInterest.push(interest);
      annualPrincipal.push(principal);
      balance = Math.max(0, endingBalance);
    }
  } else {
    // Sculpted amortization
    // Size debt as min of leverage max and PV of max debt service
    let pvMaxDebtService = 0;
    for (let i = 0; i < Math.min(tenor, years); i++) {
      const maxDebtService = annualEBITDA[i] / financing.targetDSCR;
      pvMaxDebtService += maxDebtService / Math.pow(1 + rate, i + 1);
    }

    debtAmount = Math.min(maxLeverageDebt, pvMaxDebtService);

    let balance = debtAmount;

    for (let i = 0; i < years; i++) {
      if (balance <= 0 || i >= tenor) {
        schedule.push({
          year: i + 1,
          beginningBalance: 0,
          interest: 0,
          principal: 0,
          endingBalance: 0,
          dscr: annualEBITDA[i] > 0 ? Infinity : 0,
        });
        annualInterest.push(0);
        annualPrincipal.push(0);
        continue;
      }

      const interest = balance * rate;
      const targetDebtService = annualEBITDA[i] / financing.targetDSCR;
      const principal = Math.min(
        Math.max(0, targetDebtService - interest),
        balance
      );
      const endingBalance = balance - principal;
      const debtService = interest + principal;
      const dscr = debtService > 0 ? annualEBITDA[i] / debtService : Infinity;

      schedule.push({
        year: i + 1,
        beginningBalance: balance,
        interest,
        principal,
        endingBalance: Math.max(0, endingBalance),
        dscr,
      });

      annualInterest.push(interest);
      annualPrincipal.push(principal);
      balance = Math.max(0, endingBalance);
    }
  }

  const equityAmount = totalCapex - debtAmount;

  return {
    debtAmount,
    equityAmount,
    schedule,
    annualInterest,
    annualPrincipal,
  };
}
