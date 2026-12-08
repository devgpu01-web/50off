"""Pure-Python helpers (no Django imports) so the money maths is easy to test."""
import re
from decimal import ROUND_HALF_UP, Decimal

LAKH = 100_000
CRORE = 10_000_000


def indian_commas(n: int) -> str:
    """12345678 -> '1,23,45,678'."""
    s = str(abs(int(n)))
    if len(s) > 3:
        head, tail = s[:-3], s[-3:]
        head = re.sub(r"(\d)(?=(\d\d)+$)", r"\1,", head)
        s = f"{head},{tail}"
    return ("-" if n < 0 else "") + s


def _trim(d: Decimal) -> str:
    return format(d.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP).normalize(), "f")


def format_inr(amount: int, rent: bool = False) -> str:
    """Sale: 16500000 -> '₹1.65 Cr', 9500000 -> '₹95 Lakh'. Rent: '₹45,000 / month'."""
    amount = int(amount)
    if rent:
        return f"₹{indian_commas(amount)} / month"
    if amount >= CRORE:
        return f"₹{_trim(Decimal(amount) / CRORE)} Cr"
    if amount >= LAKH:
        return f"₹{_trim(Decimal(amount) / LAKH)} Lakh"
    return f"₹{indian_commas(amount)}"


def price_per_sqft(price: int, area_sqft: int) -> int:
    if not area_sqft or area_sqft <= 0:
        raise ValueError("Area must be greater than zero.")
    return int((Decimal(price) / Decimal(area_sqft)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def emi(principal: float, annual_rate_pct: float, years: int) -> int:
    """Standard reducing-balance EMI, rounded to the nearest rupee."""
    n = int(years) * 12
    if principal <= 0 or n <= 0:
        return 0
    r = annual_rate_pct / 12 / 100
    if r == 0:
        return round(principal / n)
    f = (1 + r) ** n
    return round(principal * r * f / (f - 1))


def normalize_phone(raw: str) -> str:
    """Return a 10-digit Indian mobile number or raise ValueError."""
    digits = re.sub(r"\D", "", raw or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    elif len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]
    if not re.fullmatch(r"[6-9]\d{9}", digits):
        raise ValueError("Enter a valid 10-digit Indian mobile number.")
    return digits
