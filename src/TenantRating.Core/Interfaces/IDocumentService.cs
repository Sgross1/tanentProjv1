
using TenantRating.Core.DTOs;

namespace TenantRating.Core.Interfaces;

public interface IDocumentService
{
    // Analyze a list of files and return aggregated data
    Task<PayslipDataDto> AnalyzePayslipsAsync(List<(Stream Stream, string FileName)> files);
}
