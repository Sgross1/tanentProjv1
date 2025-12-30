
namespace TenantRating.Core.Services;

public static class RentabilityScoreCalculator
{
    // =============================================================
    // Constants (Tweaked for Risk-Adjusted Income)
    // =============================================================
   
    // Risk factors (Haircuts) - Reduction for safety buffer
    private const decimal KidExpenseFactor = 400m;    // Risk per child
    private const decimal MarriedExpenseFactor = 300m; // Risk per spouse
   
    // Debt-to-Income Ratio (DTI)
    private const decimal RentToIncomeRatio = 0.35m; // 35% of adjusted income allocated for rent
   
    // =============================================================
    // Step I: Intermediate Score (TempScore)
    // =============================================================

    /// <summary>
    /// Calculates "Risk-Adjusted Income".
    /// </summary>
    public static decimal CalculateTempScore(
        decimal netIncome,
        int numChildren,
        bool isMarried,
        decimal seniorityYears, // Changed to decimal to support 1.5 years etc if needed, usually int is fine but flexibility is good
        decimal pensionGrossAmount) // Changed from percentage to Absolute Amount
    {
        decimal tempScore = netIncome;
       
        // --- 1. Risk Adjustments (Haircuts) ---
        
        // Child Deduction
        tempScore -= numChildren * KidExpenseFactor;
       
        // Marriage Deduction
        if (isMarried)
        {
            tempScore -= MarriedExpenseFactor;
        }
       
        // --- 2. Quality Bonuses ---
       
        // Seniority Bonus
        tempScore += CalculateSeniorityBonus(seniorityYears);
       
        // Pension Responsibility Bonus (Using Absolute Amount)
        tempScore += CalculatePensionBonus(pensionGrossAmount);
       
        // Ensure non-negative
        return Math.Max(0, tempScore);
    }
   
    private static decimal CalculateSeniorityBonus(decimal yearsSeniority)
    {
        if (yearsSeniority >= 9) return yearsSeniority * 35m; 
        else if (yearsSeniority >= 4) return yearsSeniority * 25m; 
        else return yearsSeniority * 15m; 
    }
   
    private static decimal CalculatePensionBonus(decimal pensionGrossAmount)
    {
        // LOGIC CHANGE: Check absolute amount instead of percentage
        // Thresholds: e.g., > 700 NIS is very good, > 400 NIS is okay.
        if (pensionGrossAmount >= 700m) return 50m;
        else if (pensionGrossAmount >= 400m) return 20m;
        else return 0m;
    }

    // =============================================================
    // Step II: Final Score
    // =============================================================

    public static decimal CalculateFinalScore(
        decimal tempScore,
        decimal requestedRent)
    {
        if (requestedRent <= 0) return 100m;

        // 1. Max Affordable Rent (35% of Adjusted Income)
        decimal maxAffordableRent = tempScore * RentToIncomeRatio;

        // 2. Risk Ratio
        // If Ability (4000) > Rent (3000) -> Ratio 1.33 -> Score > 100
        decimal riskRatio = maxAffordableRent / requestedRent;

        // 3. Convert to Score
        decimal finalScore = riskRatio * 100m;

        // Clamp 0-100 (casted to match DTO if needed, but keeping high precision internally)
        return Math.Min(Math.Max(finalScore, 0m), 100m);
    }
}
