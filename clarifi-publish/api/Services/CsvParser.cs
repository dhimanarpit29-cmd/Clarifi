using System.Globalization;
using System.Text;
using ClarifiApi.Models;

namespace ClarifiApi.Services;

public class CsvParser : ICsvParser
{
    private static readonly string[] DateFormats =
    [
        "MM/dd/yyyy", "M/d/yyyy", "yyyy-MM-dd", "dd/MM/yyyy",
        "MM-dd-yyyy", "M-d-yyyy", "dd-MM-yyyy",
        "MM/dd/yy", "M/d/yy", "yyyy/MM/dd",
        "MMM dd, yyyy", "dd MMM yyyy", "MMMM dd, yyyy"
    ];

    public async Task<List<Transaction>> ParseAsync(Stream csvStream, string source)
    {
        var transactions = new List<Transaction>();

        // Strip BOM and read all text
        using var reader = new StreamReader(csvStream, Encoding.UTF8, detectEncodingFromByteOrderMarks: true);
        var content = await reader.ReadToEndAsync();
        content = content.TrimStart('\uFEFF'); // strip BOM if still present

        var lines = content.Split(["\r\n", "\n", "\r"], StringSplitOptions.None);
        if (lines.Length == 0) return transactions;

        var headerLine = lines[0];
        if (string.IsNullOrWhiteSpace(headerLine)) return transactions;

        var format = DetectFormat(headerLine);
        var columnMap = format == CsvFormat.AutoDetect ? BuildColumnMap(headerLine) : null;

        for (int i = 1; i < lines.Length; i++)
        {
            var line = lines[i];
            if (string.IsNullOrWhiteSpace(line)) continue;

            var tx = format switch
            {
                CsvFormat.Chase => ParseChase(line, source),
                CsvFormat.BankOfAmerica => ParseBankOfAmerica(line, source),
                CsvFormat.CapitalOne => ParseCapitalOne(line, source),
                CsvFormat.AutoDetect => ParseAutoDetect(line, source, columnMap!),
                _ => ParseStandard(line, source)
            };

            if (tx is not null)
                transactions.Add(tx);
        }

        return transactions;
    }

    private static CsvFormat DetectFormat(string header)
    {
        var lower = header.ToLowerInvariant();
        if (lower.Contains("posting date") && lower.Contains("description"))
            return CsvFormat.Chase;
        if (lower.Contains("posted date") && lower.Contains("payee"))
            return CsvFormat.BankOfAmerica;
        if (lower.Contains("transaction date") && lower.Contains("posted date") && lower.Contains("card no"))
            return CsvFormat.CapitalOne;

        // Auto-detect if we can find date and amount-like columns
        var cols = SplitCsvLine(lower);
        bool hasDate = cols.Any(c => c.Trim().Contains("date"));
        bool hasAmount = cols.Any(c =>
        {
            var t = c.Trim();
            return t.Contains("amount") || t.Contains("debit") || t.Contains("credit");
        });
        if (hasDate && hasAmount)
            return CsvFormat.AutoDetect;

        return CsvFormat.Standard;
    }

    private static ColumnMap BuildColumnMap(string headerLine)
    {
        var cols = SplitCsvLine(headerLine);
        var map = new ColumnMap();

        for (int i = 0; i < cols.Length; i++)
        {
            var col = cols[i].Trim().ToLowerInvariant();
            if (map.DateIndex < 0 && (col.Contains("date") || col == "posted" || col == "when"))
                map.DateIndex = i;
            else if (map.DescriptionIndex < 0 && (col.Contains("description") || col.Contains("narrative")
                || col.Contains("memo") || col.Contains("payee") || col.Contains("merchant")
                || col.Contains("details") || col.Contains("name") || col.Contains("reference")))
                map.DescriptionIndex = i;
            else if (map.AmountIndex < 0 && col.Contains("amount"))
                map.AmountIndex = i;
            else if (map.DebitIndex < 0 && (col.Contains("debit") || col.Contains("withdrawal") || col.Contains("money out")))
                map.DebitIndex = i;
            else if (map.CreditIndex < 0 && (col.Contains("credit") || col.Contains("deposit") || col.Contains("money in")))
                map.CreditIndex = i;
        }

        return map;
    }

    private static Transaction? ParseAutoDetect(string line, string source, ColumnMap map)
    {
        var cols = SplitCsvLine(line);

        // Date
        if (map.DateIndex < 0 || map.DateIndex >= cols.Length) return null;
        if (!TryParseDate(cols[map.DateIndex], out var date)) return null;

        // Description
        string description = "Unknown";
        if (map.DescriptionIndex >= 0 && map.DescriptionIndex < cols.Length)
            description = cols[map.DescriptionIndex].Trim('"', ' ');

        // Amount — prefer single amount column, fall back to debit/credit
        decimal amount;
        TransactionType type;

        if (map.AmountIndex >= 0 && map.AmountIndex < cols.Length && TryParseAmount(cols[map.AmountIndex], out var amt))
        {
            amount = Math.Abs(amt);
            type = amt < 0 ? TransactionType.Debit : TransactionType.Credit;
        }
        else if (map.DebitIndex >= 0 || map.CreditIndex >= 0)
        {
            decimal debit = 0, credit = 0;
            if (map.DebitIndex >= 0 && map.DebitIndex < cols.Length)
                TryParseAmount(cols[map.DebitIndex], out debit);
            if (map.CreditIndex >= 0 && map.CreditIndex < cols.Length)
                TryParseAmount(cols[map.CreditIndex], out credit);

            if (debit != 0)
            {
                amount = Math.Abs(debit);
                type = TransactionType.Debit;
            }
            else if (credit != 0)
            {
                amount = Math.Abs(credit);
                type = TransactionType.Credit;
            }
            else
            {
                return null;
            }
        }
        else
        {
            return null;
        }

        return new Transaction
        {
            Date = date,
            Description = description,
            Amount = amount,
            Type = type,
            Source = source
        };
    }

    private static Transaction? ParseStandard(string line, string source)
    {
        var cols = SplitCsvLine(line);
        if (cols.Length < 3) return null;

        if (!TryParseDate(cols[0], out var date)) return null;
        if (!TryParseAmount(cols[2], out var amount)) return null;

        return new Transaction
        {
            Date = date,
            Description = cols[1].Trim('"', ' '),
            Amount = Math.Abs(amount),
            Type = amount < 0 ? TransactionType.Debit : TransactionType.Credit,
            Source = source
        };
    }

    private static Transaction? ParseChase(string line, string source)
    {
        // Chase: Transaction Date, Post Date, Description, Category, Type, Amount, Memo
        var cols = SplitCsvLine(line);
        if (cols.Length < 6) return null;

        if (!TryParseDate(cols[0], out var date)) return null;
        if (!TryParseAmount(cols[5], out var amount)) return null;

        return new Transaction
        {
            Date = date,
            Description = cols[2].Trim('"', ' '),
            Amount = Math.Abs(amount),
            Type = amount < 0 ? TransactionType.Debit : TransactionType.Credit,
            Source = source
        };
    }

    private static Transaction? ParseBankOfAmerica(string line, string source)
    {
        // BoA: Posted Date, Reference Number, Payee, Address, Amount
        var cols = SplitCsvLine(line);
        if (cols.Length < 5) return null;

        if (!TryParseDate(cols[0], out var date)) return null;
        if (!TryParseAmount(cols[4], out var amount)) return null;

        return new Transaction
        {
            Date = date,
            Description = cols[2].Trim('"', ' '),
            Amount = Math.Abs(amount),
            Type = amount < 0 ? TransactionType.Debit : TransactionType.Credit,
            Source = source
        };
    }

    private static Transaction? ParseCapitalOne(string line, string source)
    {
        // Capital One: Transaction Date, Posted Date, Card No., Description, Category, Debit, Credit
        var cols = SplitCsvLine(line);
        if (cols.Length < 7) return null;

        if (!TryParseDate(cols[0], out var date)) return null;

        TryParseAmount(cols[5], out var debit);
        TryParseAmount(cols[6], out var credit);

        decimal amount;
        TransactionType type;
        if (debit != 0)
        {
            amount = Math.Abs(debit);
            type = TransactionType.Debit;
        }
        else if (credit != 0)
        {
            amount = Math.Abs(credit);
            type = TransactionType.Credit;
        }
        else
        {
            return null;
        }

        return new Transaction
        {
            Date = date,
            Description = cols[3].Trim('"', ' '),
            Amount = amount,
            Type = type,
            Source = source
        };
    }

    private static bool TryParseDate(string value, out DateTime date)
    {
        var cleaned = value.Trim().Trim('"', ' ');
        return DateTime.TryParseExact(cleaned, DateFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out date)
            || DateTime.TryParse(cleaned, CultureInfo.InvariantCulture, DateTimeStyles.None, out date);
    }

    private static bool TryParseAmount(string value, out decimal amount)
    {
        // Strip currency symbols, whitespace, thousands separators
        var cleaned = value.Trim().Trim('"', ' ');
        cleaned = cleaned.Replace("$", "").Replace("£", "").Replace("€", "")
                         .Replace("¥", "").Replace(",", "").Trim();

        if (string.IsNullOrWhiteSpace(cleaned))
        {
            amount = 0;
            return false;
        }

        // Handle parentheses as negative: (123.45) → -123.45
        if (cleaned.StartsWith('(') && cleaned.EndsWith(')'))
        {
            cleaned = "-" + cleaned.Trim('(', ')');
        }

        return decimal.TryParse(cleaned, NumberStyles.Any, CultureInfo.InvariantCulture, out amount);
    }

    private static string[] SplitCsvLine(string line)
    {
        var fields = new List<string>();
        var current = "";
        var inQuotes = false;

        foreach (var c in line)
        {
            if (c == '"') { inQuotes = !inQuotes; continue; }
            if (c == ',' && !inQuotes) { fields.Add(current); current = ""; continue; }
            current += c;
        }
        fields.Add(current);
        return fields.ToArray();
    }

    private enum CsvFormat { Standard, Chase, BankOfAmerica, CapitalOne, AutoDetect }

    private class ColumnMap
    {
        public int DateIndex { get; set; } = -1;
        public int DescriptionIndex { get; set; } = -1;
        public int AmountIndex { get; set; } = -1;
        public int DebitIndex { get; set; } = -1;
        public int CreditIndex { get; set; } = -1;
    }
}
