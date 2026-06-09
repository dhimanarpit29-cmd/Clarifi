using ClarifiApi.Models;

namespace ClarifiApi.Services;

public class KeywordCategorizer : ICategorizer
{
    private static readonly List<Category> Categories =
    [
        new() { Name = "Food & Dining", Type = CategoryType.Expense, Keywords = ["restaurant", "mcdonald", "starbucks", "doordash", "uber eats", "grubhub", "chipotle", "pizza", "cafe", "diner", "wendy", "burger", "taco", "sushi", "thai", "panda express", "panera", "chick-fil-a", "subway", "popeyes", "dunkin", "kfc", "domino", "wingstop", "five guys", "shake shack", "waffle house", "ihop", "denny", "applebee", "olive garden", "postmates", "seamless", "eat24", "gopuff"] },
        new() { Name = "Groceries", Type = CategoryType.Expense, Keywords = ["walmart", "target", "costco", "trader joe", "whole foods", "kroger", "safeway", "aldi", "grocery", "market", "publix", "wegmans", "h-e-b", "food lion", "giant", "sprouts", "fresh market", "sam's club", "bj's wholesale", "instacart", "shipt", "fresh direct"] },
        new() { Name = "Transport", Type = CategoryType.Expense, Keywords = ["uber", "lyft", "gas", "shell", "chevron", "bp", "exxon", "parking", "toll", "transit", "metro", "fuel", "sunoco", "marathon", "wawa", "speedway", "citgo", "car wash", "auto repair", "jiffy lube", "midas", "tire", "amtrak", "greyhound", "mta", "cta", "bart", "wmata"] },
        new() { Name = "Subscriptions", Type = CategoryType.Expense, Keywords = ["netflix", "spotify", "hulu", "disney+", "apple.com/bill", "amazon prime", "youtube premium", "hbo", "adobe", "microsoft 365", "openai", "github", "chatgpt", "paramount+", "peacock", "crunchyroll", "audible", "kindle unlimited", "icloud", "google storage", "dropbox", "1password", "lastpass", "nordvpn", "expressvpn"] },
        new() { Name = "Shopping", Type = CategoryType.Expense, Keywords = ["amazon", "ebay", "etsy", "nordstrom", "macys", "zara", "h&m", "nike", "best buy", "apple store", "target", "shein", "asos", "gap", "old navy", "uniqlo", "adidas", "puma", "lululemon", "anthropologie", "urban outfitters", "home depot", "lowe's", "ikea", "wayfair", "pottery barn", "crate & barrel", "tj maxx", "marshalls", "ross stores", "dollar tree", "five below"] },
        new() { Name = "Utilities", Type = CategoryType.Expense, Keywords = ["electric", "water", "gas bill", "internet", "comcast", "verizon", "at&t", "t-mobile", "phone bill", "spectrum", "xfinity", "cox", "centurylink", "duke energy", "pge", "con edison", "sewage", "trash", "waste management", "sprint", "cricket", "mint mobile", "google fi"] },
        new() { Name = "Housing", Type = CategoryType.Expense, Keywords = ["rent", "mortgage", "hoa", "property tax", "insurance", "landlord", "lease", "apartment", "zillow", "real estate", "home warranty", "homeowner", "renter"] },
        new() { Name = "Health", Type = CategoryType.Expense, Keywords = ["pharmacy", "cvs", "walgreens", "doctor", "hospital", "dental", "vision", "health", "medical", "clinic", "urgent care", "kaiser", "aetna", "cigna", "unitedhealth", "blue cross", "prescription", "copay", "lab", "therapy", "counseling", "optometrist", "dermatolog", "physiotherapy"] },
        new() { Name = "Entertainment", Type = CategoryType.Expense, Keywords = ["movie", "theater", "concert", "ticket", "steam", "playstation", "xbox", "game", "amc", "regal", "cinemark", "ticketmaster", "stubhub", "eventbrite", "museum", "zoo", "theme park", "bowling", "arcade", "dave & buster", "topgolf", "escape room", "spotify", "twitch"] },
        new() { Name = "Education", Type = CategoryType.Expense, Keywords = ["tuition", "university", "college", "school", "coursera", "udemy", "skillshare", "masterclass", "textbook", "chegg", "student loan", "fafsa", "scholarship", "pluralsight", "linkedin learning", "edx", "khan academy"] },
        new() { Name = "Travel", Type = CategoryType.Expense, Keywords = ["hotel", "airbnb", "airline", "flight", "booking.com", "expedia", "kayak", "tripadvisor", "vrbo", "southwest", "delta", "united airline", "american airline", "jet blue", "spirit", "frontier", "marriott", "hilton", "hyatt", "hertz", "enterprise", "avis", "tsa", "airport", "cruise", "hostel"] },
        new() { Name = "Personal Care", Type = CategoryType.Expense, Keywords = ["salon", "barber", "spa", "gym", "fitness", "planet fitness", "equinox", "orangetheory", "soulcycle", "peloton", "yoga", "nail", "beauty", "sephora", "ulta", "waxing", "haircut", "massage", "skincare", "bath & body"] },
        new() { Name = "Pets", Type = CategoryType.Expense, Keywords = ["pet", "vet", "veterinar", "petsmart", "petco", "chewy", "dog food", "cat food", "animal hospital", "grooming"] },
        new() { Name = "Income", Type = CategoryType.Income, Keywords = ["payroll", "direct deposit", "salary", "transfer from", "interest earned", "dividend", "refund", "reimbursement", "cashback", "tax refund", "ach credit", "bonus", "commission"] },
        new() { Name = "Transfer", Type = CategoryType.Transfer, Keywords = ["transfer", "zelle", "venmo", "paypal", "cash app", "wire transfer", "ach transfer", "account transfer", "bank transfer", "crypto", "coinbase", "robinhood"] },
    ];

    public string Categorize(string description)
    {
        var lower = description.ToLowerInvariant();
        foreach (var cat in Categories)
        {
            if (cat.Keywords.Any(k => lower.Contains(k)))
                return cat.Name;
        }
        return "Uncategorized";
    }

    public List<Category> GetCategories() => Categories;
}
